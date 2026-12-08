"""Design each cast voice once, then speak every line with it; keep the take Whisper-style length checks like best. Local Qwen3-TTS.
  HF_HOME=~/scratch/qwen-tts/hf HF_HUB_OFFLINE=1 ~/scratch/qwen-tts/venv/bin/python voices.py WORKDIR"""
import fcntl, gc, hashlib, json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf, torch
from huggingface_hub import snapshot_download
from qwen_tts import Qwen3TTSModel
from lines import CAST, items
W = Path(sys.argv[1]); V = W / "voices"; O = W / "lines"; V.mkdir(exist_ok=True); O.mkdir(exist_ok=True)
redo = set(sys.argv[2:])
lock = open(Path.home() / "scratch/qwen-tts/gpu.lock", "w"); fcntl.flock(lock, fcntl.LOCK_EX)
load = lambda n: Qwen3TTSModel.from_pretrained(snapshot_download(f"Qwen/Qwen3-TTS-12Hz-1.7B-{n}"), device_map="cuda:0", dtype=torch.bfloat16)
need = [c for c in CAST if not (V / f"{c}.wav").exists()]
if need:
    m = load("VoiceDesign")
    for c in need:
        torch.manual_seed(4242 + len(c)); w, sr = m.generate_voice_design(text=CAST[c][1], instruct=CAST[c][0], language="English"); sf.write(V / f"{c}.wav", w[0], sr); print("voice", c, f"{len(w[0]) / sr:.1f}s", flush=True)
    del m; gc.collect(); torch.cuda.empty_cache()
m = load("Base"); P = {c: m.create_voice_clone_prompt(ref_audio=str(V / f"{c}.wav"), ref_text=CAST[c][1]) for c in CAST}
for who, e, i, text in items():
    name = f"{who}-{e}-{i}"; dst = O / f"{name}.mp3"
    if dst.exists() and name not in redo: continue
    exp = .35 + len(text) / 15; best = None
    for k in range(4):
        torch.manual_seed(int(hashlib.sha256((name + text).encode()).hexdigest()[:7], 16) + k + (50 if name in redo else 0)); w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=P[who], temperature=.85, top_p=.95); w = w[0].astype(np.float32); d = len(w) / sr
        if best is None or abs(d - exp) < abs(best[1] - exp): best = (w, d)
        if .45 * exp <= d <= 2 * exp + .7: break
    raw = W / "raw.wav"; sf.write(raw, best[0], sr); trim = "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"highpass=f=75,{trim},areverse,{trim},areverse,apad=pad_dur=0.08,loudnorm=I=-15:TP=-1.5:LRA=9", "-ac", "1", "-ar", "24000", "-b:a", "56k", str(dst)], check=True); print(name, f"{best[1]:.1f}s", flush=True)
