"""Фоновые задачи: очередь проектов и перерендер клипов."""
from __future__ import annotations

import os
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Dict

from . import db, live, pipeline, resources
from .config import MAX_WORKERS

_project_pool = ThreadPoolExecutor(max_workers=max(1, MAX_WORKERS), thread_name_prefix="project")
# Размер пула фиксирован (его нельзя менять на ходу), а фактическое число
# параллельных рендеров ограничивает шлагбаум по «мощности» из настроек.
_clip_pool = ThreadPoolExecutor(max_workers=max(1, resources.max_render_workers()),
                                thread_name_prefix="clip")
_clip_gate = resources.ConcurrencyGate(resources.render_workers)
_lock = threading.Lock()
_clip_running: set[str] = set()

# Каждый эфир — отдельный поток. Раньше стримы шли через пул на 3 места, и
# несколько «ждущих эфир» записей навсегда занимали очередь: следующая запись
# висела на «Запись · подключение», хотя ничего не начиналось.
MAX_STREAMS = max(1, int(os.environ.get("VIRALCUT_MAX_STREAMS", "6")))
_streams: Dict[str, threading.Thread] = {}
_streams_lock = threading.Lock()


_running: Dict[str, int] = {}
_pending: Dict[str, Any] = {}
_running_lock = threading.Lock()


def is_running(pid: str) -> bool:
    """Идёт ли уже обработка этого проекта (защита от двойного запуска)."""
    with _running_lock:
        return bool(_running.get(pid))


def _mark(pid: str, delta: int) -> None:
    with _running_lock:
        count = _running.get(pid, 0) + delta
        if count <= 0:
            _running.pop(pid, None)
        else:
            _running[pid] = count


def _guarded(pid: str, target) -> None:
    """Запускает задачу, если для проекта ещё нет активной обработки.

    Если обработка уже идёт (например, пользователь нажал «повторить» во время
    отмены), задача ставится в очередь на этот же проект и стартует сразу после
    завершения текущей — вместо второй параллельной обработки.
    """
    with _running_lock:
        if _running.get(pid):
            _pending[pid] = target
            return
        _running[pid] = 1

    def work() -> None:
        try:
            target()
        except Exception as exc:  # noqa: BLE001
            db.update_project(pid, status="error", error=str(exc)[:600], stage="Ошибка")
        finally:
            with _running_lock:
                _running.pop(pid, None)
                nxt = _pending.pop(pid, None)
            if nxt is not None:
                _guarded(pid, nxt)

    _project_pool.submit(work)


def submit_project(pid: str) -> None:
    _guarded(pid, lambda: pipeline.run_project(pid))


def submit_stream(pid: str, options: dict) -> None:
    with _streams_lock:
        existing = _streams.get(pid)
        if existing is not None and existing.is_alive():
            return
        if sum(1 for t in _streams.values() if t.is_alive()) >= MAX_STREAMS:
            db.update_project(
                pid, status="error", stage="Слишком много одновременных записей",
                error=f"Одновременно можно записывать не больше {MAX_STREAMS} эфиров.")
            return

        def work() -> None:
            try:
                live.run_stream(pid, options)
            except Exception as exc:  # noqa: BLE001
                db.update_project(pid, status="error", error=str(exc)[:600], stage="Ошибка стрима")
            finally:
                with _streams_lock:
                    _streams.pop(pid, None)

        thread = threading.Thread(target=work, name=f"live-{pid}", daemon=True)
        _streams[pid] = thread
        thread.start()


def submit_prepare(pid: str) -> None:
    _guarded(pid, lambda: pipeline.prepare_project(pid))


def submit_process(pid: str) -> None:
    _guarded(pid, lambda: pipeline.process_project(pid))


def submit_rerender(clip_id: str, payload: Dict[str, Any], *, cleanup_on_error=()) -> bool:
    with _lock:
        if clip_id in _clip_running:
            return False
        previous = db.get_clip(clip_id)
        if not previous:
            return False
        db.update_clip(clip_id, status="rendering", error=None)
        _clip_running.add(clip_id)

    def work() -> None:
        try:
            with _clip_gate:
                pipeline.rerender_clip(clip_id, payload)
        except Exception as exc:  # noqa: BLE001
            for path in cleanup_on_error:
                try:
                    path.unlink(missing_ok=True)
                except OSError as cleanup_error:
                    print(f"[render] не удалось удалить {path.name}: {cleanup_error}", file=sys.stderr)
            previous_ready = (previous["status"] == "ready" and previous.get("path")
                              and Path(previous["path"]).is_file())
            db.update_clip(clip_id, status="ready" if previous_ready else "error", error=str(exc)[:500])
            print(f"[render] пересборка клипа {clip_id}: {exc}", file=sys.stderr, flush=True)
        finally:
            with _lock:
                _clip_running.discard(clip_id)

    _clip_pool.submit(work)
    return True
