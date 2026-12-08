"""Chapter-by-chapter Stage B/C v7 production runner for Ai giữ lịch hẹn (C01–C12).

v7 Gold Standard upgrades:
- Live-3D Opening (6.0s in c01) + Live-3D Chapter reveals (c01..c12) + velvet outros (c01..c11) & closing card (c12)
- Dynamic ~5.6s/shot motivated cadence (replaces old static 5 shots/chapter with ~20–26 diverse shots/chapter)
- Reuses 100% complete local LucyLab voice cache (485 WAVs, zero new API calls)
- Low-disk cleanup after every chapter passes verify_media
- Assembles films/ai-giu-lich-hen/full/media/final/ai-giu-lich-hen-full-v7.mp4 + merged SRT + 12-chapter contact sheet
"""
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))

from runtime.audio.production import assemble_pcm, measure_pcm, subtitles
from runtime.capture.driver import capture
from runtime.capture.finish import finish
from runtime.timeline.compiler import compile_timeline

FILM_DIR = ROOT / "films/ai-giu-lich-hen"
FULL_DIR = FILM_DIR / "full"
MEDIA_DIR = FULL_DIR / "media"

DIAGNOSTICS = (
    "f=>{const s=pilotSeek(f);return {frame:f,chapter:s.chapter,shot:s.shot,"
    "shotKind:s.shotKind,angleKind:s.angleKind,location:s.location,tLive:s.tLive,cam:s.camera.pos}}"
)


def validate_diagnostics(rows):
    for r in rows:
        if not all(math.isfinite(v) for v in r["cam"]):
            raise ValueError(f"non-finite camera at frame {r['frame']}")
    return {"status": "PASS", "samples": len(rows)}


def chapter_dir(cid: str) -> Path:
    return MEDIA_DIR / "chapters_v7" / cid


def map_sentences_to_units(trial_cues, unit_texts):
    """Map LucyLab split sentences back to exact source_unit_ids in order."""
    out = []
    u_idx = 0
    accum = ""
    for row in trial_cues:
        sent = " ".join(row["text"].split())
        target = " ".join(unit_texts[u_idx][1].split())
        accum = sent if not accum else f"{accum} {sent}"
        out.append((row, [unit_texts[u_idx][0]]))
        if accum == target:
            u_idx += 1
            accum = ""
    if u_idx != len(unit_texts) or accum:
        raise RuntimeError(f"Sentence-to-unit alignment mismatch: u_idx={u_idx}/{len(unit_texts)}, rem='{accum[:60]}'")
    return out


def pack_live_shots(cid: str, location: str, cue_spans: list[tuple[int, int]], start_frame: int, end_frame: int):
    """Pack measured sentences into ~5.6s motivated visual shots (3.5s..7.2s range, splitting >7.5s sentences)."""
    MIN_F = 105   # 3.5s
    MAX_F = 204   # 6.8s target ceiling
    SPLIT_F = 228 # 7.6s -> split long sentence cleanly at midpoint for reaction/insert cut

    raw_intervals = []
    cur_start = start_frame
    cur_end = start_frame

    for idx, (_, c_end) in enumerate(cue_spans):
        proposed_dur = c_end - cur_start
        cur_dur = cur_end - cur_start
        if cur_dur >= MIN_F and proposed_dur > MAX_F:
            raw_intervals.append((cur_start, cur_end))
            cur_start = cur_end
        cur_end = c_end
        # If last cue, close out
        if idx == len(cue_spans) - 1:
            if cur_end - cur_start < 72 and raw_intervals:
                prev_s, _ = raw_intervals.pop()
                raw_intervals.append((prev_s, end_frame))
            else:
                raw_intervals.append((cur_start, end_frame))

    # Subdivide any unusually long single-sentence interval (>7.6s) into balanced ~5s cuts
    final_intervals = []
    for s, e in raw_intervals:
        dur = e - s
        if dur > SPLIT_F:
            parts = max(2, round(dur / 168))
            step = dur // parts
            pos = s
            for p in range(parts):
                nxt = e if p == parts - 1 else pos + step
                final_intervals.append((pos, nxt))
                pos = nxt
        else:
            final_intervals.append((s, e))

    shots = []
    for i, (s, e) in enumerate(final_intervals, 1):
        shots.append({
            "id": f"{cid}-s{i:02d}",
            "chapter": cid,
            "kind": "live",
            "location": location,
            "start_frame": s,
            "end_frame": e,
        })
    return shots


def prepare_chapter(cid: str):
    voice_dir = MEDIA_DIR / "voice" / cid
    trial_path = voice_dir / "trial.json"
    if not trial_path.exists():
        raise FileNotFoundError(f"Missing LucyLab voice manifest: {trial_path}")
    trial = json.loads(trial_path.read_text(encoding="utf-8"))
    cinematic = json.loads((FILM_DIR / "cinematic.json").read_text(encoding="utf-8"))
    source_lines = (FILM_DIR / "source.txt").read_text(encoding="utf-8-sig").splitlines()

    ch_units = [u for u in cinematic["source_units"] if u["chapter_id"] == cid and u["kind"] == "narration"]
    unit_texts = [(u["id"], "\n".join(source_lines[u["line_start"] - 1 : u["line_end"]])) for u in ch_units]
    source_units = [{"id": uid, "read": True, "text": txt} for uid, txt in unit_texts]

    ch_shots = [s for s in cinematic["shots"] if s["id"].startswith(cid + "-")]
    scene = next(sc for sc in cinematic["scenes"] if sc["id"] == ch_shots[0]["scene_id"])
    location = scene["location_id"]

    mapped = map_sentences_to_units(trial["cues"], unit_texts)

    out_dir = chapter_dir(cid)
    pcm_dir = out_dir / "voice-48k"
    stems_dir = out_dir / "stems"
    pcm_dir.mkdir(parents=True, exist_ok=True)
    stems_dir.mkdir(parents=True, exist_ok=True)

    compiled_cues = []
    for row, uids in mapped:
        if row.get("status") != "COMPLETE":
            raise RuntimeError(f"{cid} {row['id']} not COMPLETE (status={row.get('status')})")
        src_wav = voice_dir / row["file"]
        dst_wav = pcm_dir / f"{row['id']}.wav"
        if not dst_wav.exists():
            subprocess.run(
                ["ffmpeg", "-n", "-v", "error", "-i", str(src_wav), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst_wav)],
                check=True,
                capture_output=True,
            )
        meta = measure_pcm(dst_wav, channels=2, sample_rate=48000)
        compiled_cues.append({
            "id": f"{cid}-{row['id']}",
            "source_unit_ids": uids,
            "text": row["text"],
            "audio": str(dst_wav.relative_to(ROOT)),
            "samples": meta["samples"],
            "audio_sha256": meta["sha256"],
            "pause_after_frames": 10,
        })

    # Live-3D Opening (c01) & Chapter Reveal lead-in + velvet outro tail
    shots = []
    if cid == "c01":
        opening_f = 180   # 6.0s live-3D piano hammers dolly
        reveal_f = 114    # 3.8s lower-left workshop crane reveal
        lead_frames = opening_f + reveal_f
        shots.append({"id": "opening", "chapter": cid, "kind": "opening", "location": location, "start_frame": 0, "end_frame": opening_f})
        shots.append({"id": f"{cid}-reveal", "chapter": cid, "kind": "reveal", "location": location, "start_frame": opening_f, "end_frame": lead_frames})
    else:
        reveal_f = 120    # 4.0s velvet rise + centered chapter super over live room
        lead_frames = reveal_f
        shots.append({"id": f"{cid}-reveal", "chapter": cid, "kind": "reveal", "location": location, "start_frame": 0, "end_frame": lead_frames})

    tail_frames = 135 if cid == "c12" else 66  # 4.5s closing title on c12; 2.2s velvet fade on c01..c11

    cursor = lead_frames
    cue_spans = []
    for c in compiled_cues:
        dur_f = (c["samples"] * 30 + 48000 - 1) // 48000
        end_f = cursor + dur_f + c["pause_after_frames"]
        cue_spans.append((cursor, end_f))
        cursor = end_f

    live_end = cursor
    total_frames = live_end + tail_frames

    live_shots = pack_live_shots(cid, location, cue_spans, lead_frames, live_end)
    shots.extend(live_shots)
    shots.append({"id": f"{cid}-outro", "chapter": cid, "kind": "outro", "location": location, "start_frame": live_end, "end_frame": total_frames})

    actions = [{"id": f"act-{cid}-main", "start_frame": 0, "end_frame": live_end, "clock": "sequence-absolute"}]

    timeline = compile_timeline(
        source_units=source_units,
        cues=compiled_cues,
        shots=shots,
        actions=actions,
        fps=30,
        sample_rate=48000,
        lead_frames=lead_frames,
        tail_frames=tail_frames,
        total_frames=total_frames,
        timing="audio",
    )
    timeline["width"] = 1920
    timeline["height"] = 1080
    timeline["chapter"] = cid
    timeline["location"] = location
    timeline["review_frames"] = sorted(set(
        [0, total_frames - 1]
        + [s["start_frame"] + (s["end_frame"] - s["start_frame"]) // 2 for s in shots]
    ))

    tl_path = out_dir / "timeline.json"
    tl_path.write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    voice_wav = stems_dir / "voice.wav"
    assemble_pcm(timeline["cues"], total_frames, fps=30, sample_rate=48000, channels=2, root=ROOT, output=voice_wav)
    srt_path = out_dir / "subtitle.srt"
    srt_path.write_text(subtitles(timeline["cues"], 30), encoding="utf-8")

    subprocess.run(["node", str(FULL_DIR / "sound.mjs"), str(tl_path), str(stems_dir), location], check=True)

    avg_live_sec = round((live_end - lead_frames) / 30 / max(1, len(live_shots)), 2)
    print(json.dumps({
        "status": "PREPARED",
        "chapter": cid,
        "location": location,
        "live_shots": len(live_shots),
        "avg_shot_sec": avg_live_sec,
        "total_shots": len(shots),
        "frames": total_frames,
        "seconds": round(total_frames / 30, 2),
    }, ensure_ascii=False))


def capture_chapter(cid: str, resume: bool = False):
    out_dir = chapter_dir(cid)
    cap_dir = out_dir / "capture"
    tl_path = out_dir / "timeline.json"
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    source_sha = hashlib.sha256((FILM_DIR / "source.txt").read_bytes()).hexdigest()
    profile_sha = hashlib.sha256((FILM_DIR / "effective-profile.json").read_bytes()).hexdigest()
    binding = {
        "film_id": "ai-giu-lich-hen",
        "revision": f"full-v7-{cid}",
        "scope": f"sequence:seq-{cid}",
        "source_sha256": source_sha,
        "profile_sha256": profile_sha,
    }
    inputs = [
        FILM_DIR / "source.txt",
        FILM_DIR / "effective-profile.json",
        FULL_DIR / "index.html",
        FULL_DIR / "assets.js",
        FULL_DIR / "motion.mjs",
        FULL_DIR / "scene.js",
        FULL_DIR / "cards.mjs",
        FULL_DIR / "acting.mjs",
        tl_path,
    ]
    entry_url = "films/ai-giu-lich-hen/full/index.html"
    active_tl = FULL_DIR / "active-timeline.json"
    active_tl.write_text(tl_path.read_text(encoding="utf-8"), encoding="utf-8")
    inputs.append(active_tl)
    has_manifest = (cap_dir / "manifest.json").exists()
    effective_resume = bool(resume and has_manifest)
    if cap_dir.exists() and not effective_resume:
        shutil.rmtree(cap_dir)
    capture(
        ROOT,
        entry_url,
        timeline,
        cap_dir,
        binding,
        inputs,
        timeline["review_frames"],
        DIAGNOSTICS,
        validate_diagnostics,
        resume=effective_resume,
    )


def finish_chapter(cid: str, cleanup: bool = False):
    out_dir = chapter_dir(cid)
    cap_dir = out_dir / "capture"
    stems_dir = out_dir / "stems"
    tl_path = out_dir / "timeline.json"
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    source_sha = hashlib.sha256((FILM_DIR / "source.txt").read_bytes()).hexdigest()
    profile_sha = hashlib.sha256((FILM_DIR / "effective-profile.json").read_bytes()).hexdigest()
    binding = {
        "film_id": "ai-giu-lich-hen",
        "revision": f"full-v7-{cid}",
        "scope": f"sequence:seq-{cid}",
        "source_sha256": source_sha,
        "profile_sha256": profile_sha,
    }
    stems = {k: stems_dir / f"{k}.wav" for k in ("voice", "music", "ambience", "sfx")}
    inputs = [FILM_DIR / "source.txt", FILM_DIR / "effective-profile.json", tl_path]
    # Restore chapter's exact active-timeline.json snapshot so multi-chapter capture -> finish verifies identically
    active_tl = FULL_DIR / "active-timeline.json"
    active_tl.write_text(tl_path.read_text(encoding="utf-8"), encoding="utf-8")
    report = finish(
        ROOT,
        cap_dir,
        timeline,
        stems,
        out_dir / "subtitle.srt",
        binding,
        inputs,
        title=f"Ai giữ lịch hẹn — {cid.upper()} (v7)",
        language="vie",
    )
    print(json.dumps({"status": report["status"], "chapter": cid, "media": report["media"], "frames": report["frames"]}, ensure_ascii=False))
    if cleanup and report.get("status") == "PASS":
        for p in [out_dir / "voice-48k", stems_dir]:
            if p.exists():
                shutil.rmtree(p)
        for name in ["picture.mp4", "mix.wav", "master.wav"]:
            f = cap_dir / name
            if f.exists():
                f.unlink()
        for h264 in cap_dir.glob("*.h264"):
            h264.unlink()
        for seg in cap_dir.glob("*.mp4"):
            if seg.name != "pilot.mp4":
                seg.unlink()
        print(f"CLEANED heavy intermediates for {cid} (kept verified pilot.mp4 & receipts)")


def concat_full():
    out_dir = MEDIA_DIR / "final"
    out_dir.mkdir(parents=True, exist_ok=True)
    concat_file = out_dir / "chapters-v7.txt"
    rows = []
    total_frames = 0
    srt_entries = []
    cue_counter = 1
    offset_ms = 0

    def tc(ms):
        return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

    for i in range(1, 13):
        cid = f"c{i:02d}"
        ch_mp4 = chapter_dir(cid) / "capture/pilot.mp4"
        tl = json.loads((chapter_dir(cid) / "timeline.json").read_text(encoding="utf-8"))
        if not ch_mp4.exists():
            raise FileNotFoundError(f"Missing verified chapter MP4: {ch_mp4}")
        rows.append(f"file '{ch_mp4.resolve()}'")
        for c in tl["cues"]:
            s_ms = offset_ms + round(c["start_frame"] * 1000 / 30)
            e_ms = offset_ms + round(c["end_frame"] * 1000 / 30)
            srt_entries.append(f"{cue_counter}\n{tc(s_ms)} --> {tc(e_ms)}\n{c['text']}")
            cue_counter += 1
        offset_ms += round(tl["total_frames"] * 1000 / 30)
        total_frames += tl["total_frames"]

    concat_file.write_text("\n".join(rows) + "\n", encoding="utf-8")
    full_srt = out_dir / "ai-giu-lich-hen-full-v7.srt"
    full_srt.write_text("\n\n".join(srt_entries) + "\n", encoding="utf-8")
    full_mp4 = out_dir / "ai-giu-lich-hen-full-v7.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_file),
            "-i", str(full_srt),
            "-map", "0:v:0", "-map", "0:a:0", "-map", "1:0",
            "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text",
            "-metadata:s:a:0", "language=vie", "-metadata:s:s:0", "language=vie",
            "-metadata", "title=Ai giữ lịch hẹn (Full 12 Chương — v7)",
            "-movflags", "+faststart",
            str(full_mp4),
        ],
        check=True,
    )
    print(json.dumps({
        "status": "PASS",
        "media": str(full_mp4.relative_to(ROOT)),
        "srt": str(full_srt.relative_to(ROOT)),
        "total_frames": total_frames,
        "minutes": round(total_frames / 30 / 60, 2),
        "subtitles": cue_counter - 1,
    }, ensure_ascii=False))


def main():
    ap = argparse.ArgumentParser(description="Chapter-by-chapter Stage B/C v7 runner for Ai giữ lịch hẹn (C01–C12)")
    ap.add_argument("--chapter", default="all", help="Chapter ID (c01..c12), comma-separated list, or 'all'")
    ap.add_argument("--stage", choices=["prepare", "capture", "finish", "concat-full"], required=True)
    ap.add_argument("--resume", action="store_true")
    ap.add_argument("--cleanup", action="store_true")
    args = ap.parse_args()

    if args.stage == "concat-full":
        concat_full()
        return

    if args.chapter == "all":
        chapters = [f"c{i:02d}" for i in range(1, 13)]
    else:
        chapters = [c.strip() for c in args.chapter.split(",") if c.strip()]

    for cid in chapters:
        if args.stage == "prepare":
            prepare_chapter(cid)
        elif args.stage == "capture":
            capture_chapter(cid, resume=args.resume)
        elif args.stage == "finish":
            finish_chapter(cid, cleanup=args.cleanup)


if __name__ == "__main__":
    main()
