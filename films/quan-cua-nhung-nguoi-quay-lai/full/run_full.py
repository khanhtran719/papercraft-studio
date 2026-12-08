"""Chapter-by-chapter Stage B/C v7 production runner for Quán của những người quay lại (FLAGSHIP-016, C01–C08)."""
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

FILM_DIR = ROOT / "films/quan-cua-nhung-nguoi-quay-lai"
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
    MIN_F, MAX_F, SPLIT_F = 105, 204, 228
    raw_intervals = []
    cur_start = cur_end = start_frame
    for idx, (_, c_end) in enumerate(cue_spans):
        if (cur_end - cur_start) >= MIN_F and (c_end - cur_start) > MAX_F:
            raw_intervals.append((cur_start, cur_end))
            cur_start = cur_end
        cur_end = c_end
        if idx == len(cue_spans) - 1:
            if cur_end - cur_start < 72 and raw_intervals:
                prev_s, _ = raw_intervals.pop()
                raw_intervals.append((prev_s, end_frame))
            else:
                raw_intervals.append((cur_start, end_frame))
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
    return [
        {"id": f"{cid}-s{i:02d}", "chapter": cid, "kind": "live", "location": location, "start_frame": s, "end_frame": e}
        for i, (s, e) in enumerate(final_intervals, 1)
    ]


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
            subprocess.run(["ffmpeg", "-n", "-v", "error", "-i", str(src_wav), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst_wav)], check=True, capture_output=True)
        meta = measure_pcm(dst_wav, channels=2, sample_rate=48000)
        compiled_cues.append({
            "id": f"{cid}-{row['id']}", "source_unit_ids": uids, "text": row["text"],
            "audio": str(dst_wav.relative_to(ROOT)), "samples": meta["samples"], "audio_sha256": meta["sha256"],
            "pause_after_frames": 10,
        })

    shots = []
    if cid == "c01":
        opening_f, reveal_f = 180, 114
        lead_frames = opening_f + reveal_f
        shots.append({"id": "opening", "chapter": cid, "kind": "opening", "location": "pho-quan-ca-phe", "start_frame": 0, "end_frame": opening_f})
        shots.append({"id": f"{cid}-reveal", "chapter": cid, "kind": "reveal", "location": "pho-quan-ca-phe", "start_frame": opening_f, "end_frame": lead_frames})
    else:
        reveal_f = 120
        lead_frames = reveal_f
        shots.append({"id": f"{cid}-reveal", "chapter": cid, "kind": "reveal", "location": location, "start_frame": 0, "end_frame": lead_frames})

    tail_frames = 135 if cid == "c08" else 72
    f_cursor = lead_frames
    cue_spans = []
    for c in compiled_cues:
        c_frames = math.ceil(c["samples"] * 30 / 48000)
        c_end = f_cursor + c_frames + c["pause_after_frames"]
        cue_spans.append((f_cursor, c_end))
        f_cursor = c_end

    live_shots = pack_live_shots(cid, location, cue_spans, lead_frames, f_cursor)
    shots.extend(live_shots)
    total_frames = f_cursor + tail_frames
    shots.append({"id": f"{cid}-outro", "chapter": cid, "kind": "outro", "location": location, "start_frame": f_cursor, "end_frame": total_frames})
    actions = [{"id": f"act-{cid}-main", "start_frame": 0, "end_frame": f_cursor, "clock": "sequence-absolute"}]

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
    timeline["review_frames"] = sorted(set([0, total_frames - 1] + [s["start_frame"] + (s["end_frame"] - s["start_frame"]) // 2 for s in shots]))
    tl_path = out_dir / "timeline.json"
    tl_path.write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    assemble_pcm(timeline["cues"], total_frames, fps=30, sample_rate=48000, channels=2, root=ROOT, output=stems_dir / "voice.wav")
    (out_dir / "subtitle.srt").write_text(subtitles(timeline["cues"], 30), encoding="utf-8")
    subprocess.run(["node", str(FULL_DIR / "sound.mjs"), str(tl_path), str(stems_dir), location], check=True)
    print(json.dumps({"status": "PREPARED", "chapter": cid, "location": location, "live_shots": len(live_shots), "total_shots": len(shots), "frames": timeline["total_frames"], "seconds": round(timeline["total_frames"] / 30, 2)}, ensure_ascii=False))


def capture_chapter(cid: str, resume: bool = False):
    out_dir = chapter_dir(cid)
    cap_dir = out_dir / "capture"
    tl_path = out_dir / "timeline.json"
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    source_sha = hashlib.sha256((FILM_DIR / "source.txt").read_bytes()).hexdigest()
    profile_sha = hashlib.sha256((FILM_DIR / "effective-profile.json").read_bytes()).hexdigest()
    binding = {"film_id": "quan-cua-nhung-nguoi-quay-lai", "revision": f"full-v7-{cid}", "scope": f"sequence:seq-{cid}", "source_sha256": source_sha, "profile_sha256": profile_sha}
    inputs = [
        FILM_DIR / "source.txt", FILM_DIR / "effective-profile.json", tl_path,
        FULL_DIR / "index.html", FULL_DIR / "scene.js", FULL_DIR / "assets.js",
        FULL_DIR / "motion.mjs", FULL_DIR / "acting.mjs", FULL_DIR / "cards.mjs",
    ]
    active_tl = FULL_DIR / "active-timeline.json"
    active_tl.write_text(tl_path.read_text(encoding="utf-8"), encoding="utf-8")
    inputs.append(active_tl)
    has_manifest = (cap_dir / "input-manifest.json").exists() or (cap_dir / "manifest.json").exists()
    effective_resume = bool(resume and has_manifest)
    if cap_dir.exists() and not effective_resume:
        shutil.rmtree(cap_dir)
    capture(ROOT, "films/quan-cua-nhung-nguoi-quay-lai/full/index.html", timeline, cap_dir, binding, inputs, timeline["review_frames"], DIAGNOSTICS, validate_diagnostics, resume=effective_resume)


def finish_chapter(cid: str, cleanup: bool = False):
    out_dir = chapter_dir(cid)
    cap_dir = out_dir / "capture"
    stems_dir = out_dir / "stems"
    tl_path = out_dir / "timeline.json"
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    source_sha = hashlib.sha256((FILM_DIR / "source.txt").read_bytes()).hexdigest()
    profile_sha = hashlib.sha256((FILM_DIR / "effective-profile.json").read_bytes()).hexdigest()
    binding = {"film_id": "quan-cua-nhung-nguoi-quay-lai", "revision": f"full-v7-{cid}", "scope": f"sequence:seq-{cid}", "source_sha256": source_sha, "profile_sha256": profile_sha}
    stems = {k: stems_dir / f"{k}.wav" for k in ("voice", "music", "ambience", "sfx")}
    inputs = [FILM_DIR / "source.txt", FILM_DIR / "effective-profile.json", tl_path]
    active_tl = FULL_DIR / "active-timeline.json"
    active_tl.write_text(tl_path.read_text(encoding="utf-8"), encoding="utf-8")
    report = finish(ROOT, cap_dir, timeline, stems, out_dir / "subtitle.srt", binding, inputs, title=f"Quán của những người quay lại — {cid.upper()} (v7)", language="vie")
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
        print(f"CLEANED heavy intermediates for {cid}")


def concat_full():
    out_dir = MEDIA_DIR / "final"
    out_dir.mkdir(parents=True, exist_ok=True)
    concat_file = out_dir / "chapters-v7.txt"
    rows, srt_entries = [], []
    total_frames, cue_counter, offset_ms = 0, 1, 0
    tc = lambda ms: f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"
    for i in range(1, 9):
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
    full_srt = out_dir / "quan-cua-nhung-nguoi-quay-lai-full-v7.srt"
    full_srt.write_text("\n\n".join(srt_entries) + "\n", encoding="utf-8")
    full_mp4 = out_dir / "quan-cua-nhung-nguoi-quay-lai-full-v7.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-i", str(full_srt),
        "-map", "0:v:0", "-map", "0:a:0", "-map", "1:0", "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text",
        "-metadata:s:a:0", "language=vie", "-metadata:s:s:0", "language=vie",
        "-metadata", "title=Quán của những người quay lại (Full 8 Chương — v7)", "-movflags", "+faststart", str(full_mp4),
    ], check=True)
    print(json.dumps({"status": "PASS", "media": str(full_mp4.relative_to(ROOT)), "srt": str(full_srt.relative_to(ROOT)), "total_frames": total_frames, "minutes": round(total_frames / 30 / 60, 2), "subtitles": cue_counter - 1}, ensure_ascii=False))


def main():
    ap = argparse.ArgumentParser(description="Stage B/C v7 runner for Quán của những người quay lại (C01–C08)")
    ap.add_argument("--chapter", default="c01")
    ap.add_argument("--stage", choices=["prepare", "capture", "finish", "concat-full"], required=True)
    ap.add_argument("--resume", action="store_true")
    ap.add_argument("--cleanup", action="store_true")
    args = ap.parse_args()
    if args.stage == "concat-full":
        concat_full()
        return
    chapters = [f"c{i:02d}" for i in range(1, 9)] if args.chapter == "all" else [c.strip() for c in args.chapter.split(",") if c.strip()]
    for cid in chapters:
        if args.stage == "prepare":
            prepare_chapter(cid)
        elif args.stage == "capture":
            capture_chapter(cid, resume=args.resume)
        elif args.stage == "finish":
            finish_chapter(cid, cleanup=args.cleanup)


if __name__ == "__main__":
    main()
