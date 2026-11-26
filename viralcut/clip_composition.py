"""Монтаж вставки и нижней дорожки для готового клипа."""
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from . import resources, utils
from .config import ffmpeg


def split_size(width: int, height: int, lower_percent: int) -> Tuple[int, int]:
    return width, 2 * round(height * (100 - lower_percent) / 200)


def compose(base: Path, output: Path, asset_dir: Path,
            insert: Optional[Dict[str, Any]], lower: Optional[Dict[str, Any]],
            canvas: Tuple[int, int], base_duration: float) -> Optional[Dict[str, float]]:
    width, height = canvas
    top = split_size(width, height, lower["percent"])[1] if lower else height
    base_info = utils.probe(base)
    base_frames = round(base_duration * 30)
    inputs: List[str] = []
    filters: List[str] = []
    segments: List[str] = []
    audio_needed = base_info["has_audio"] or bool(insert and insert["has_audio"])

    def segment(path: Path, start: float, frames: int, has_audio: bool) -> None:
        i = len(segments)
        duration = frames / 30
        inputs.extend(["-ss", f"{start:.6f}", "-i", str(path)])
        fit = (f"scale={width}:{top}:force_original_aspect_ratio=decrease:force_divisible_by=2,"
               f"pad={width}:{top}:(ow-iw)/2:(oh-ih)/2,setsar=1")
        filters.append(f"[{i}:v:0]setpts=PTS-STARTPTS,fps=30,{fit},format=yuv420p,"
                       f"tpad=stop_mode=clone:stop={frames},trim=end_frame={frames}[v{i}]")
        labels = f"[v{i}]"
        if audio_needed:
            audio = (f"[{i}:a:0]aresample=48000,aformat=channel_layouts=stereo,apad"
                     if has_audio else "anullsrc=r=48000:cl=stereo")
            filters.append(f"{audio},atrim=duration={duration:.6f},asetpts=PTS-STARTPTS[a{i}]")
            labels += f"[a{i}]"
        segments.append(labels)

    timing = None
    duration_frames = base_frames
    if insert:
        at = round(insert["at"] * 30)
        if at > base_frames:
            raise ValueError("Точка вставки за концом клипа после вырезания пауз.")
        frames = round((insert["end"] - insert["start"]) * 30)
        if at:
            segment(base, 0, at, base_info["has_audio"])
        segment(asset_dir / insert["file"], insert["start"], frames, insert["has_audio"])
        if at < base_frames:
            segment(base, at / 30, base_frames - at, base_info["has_audio"])
        timing = {"at": at / 30, "duration": frames / 30}
        duration_frames += frames
    else:
        segment(base, 0, base_frames, base_info["has_audio"])

    filters.append("".join(segments) + f"concat=n={len(segments)}:v=1:a={int(audio_needed)}[main]"
                   + ("[audio]" if audio_needed else ""))
    video = "[main]"
    if lower:
        bottom = height - top
        inputs.extend(["-stream_loop", "-1", "-i", str(asset_dir / lower["file"])])
        filters.append(f"[{len(segments)}:v:0]setpts=PTS-STARTPTS,fps=30,"
                       f"scale={width}:{bottom}:force_original_aspect_ratio=decrease:force_divisible_by=2,"
                       f"pad={width}:{bottom}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p[lower]")
        filters.append("[main][lower]vstack=shortest=1[video]")
        video = "[video]"

    threads = str(resources.ffmpeg_threads())
    cmd = [ffmpeg(), "-y", "-v", "error", *inputs, "-filter_complex_threads", threads,
           "-filter_complex", ";".join(filters), "-map", video]
    if audio_needed:
        cmd += ["-map", "[audio]", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "libx264", "-threads", threads, "-preset", "veryfast", "-crf", "19",
            "-r", "30", "-t", f"{duration_frames / 30:.6f}", "-movflags", "+faststart", str(output)]
    result = utils.run(cmd, timeout=900)
    if result.returncode or not output.is_file():
        raise RuntimeError(f"Не удалось собрать дополнительное видео: {result.stderr[-400:]}")
    return timing
