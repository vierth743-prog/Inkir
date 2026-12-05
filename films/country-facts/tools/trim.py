"""Decode the ElevenLabs mp3 clips to 48 kHz mono wav and trim only the leading/trailing silence (10 ms RMS under -50 dBFS, 40 ms margin).
usage: python tools/trim.py voice/   (needs ffmpeg on PATH)"""
import sys, os, glob, subprocess, io, numpy as np, soundfile as sf
d = sys.argv[1]
for f in sorted(glob.glob(os.path.join(d, '*.mp3'))):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '48000', '-ac', '1', '-f', 'wav', '-'], capture_output=True, check=True).stdout
    y, sr = sf.read(io.BytesIO(raw)); h = 480
    e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y), h)]); on = np.where(20 * np.log10(e + 1e-9) > -50)[0]
    a, b = (max(0, (on[0] - 4) * h), min(len(y), (on[-1] + 5) * h)) if len(on) else (0, len(y))
    z = y[a:b].copy(); f8 = min(len(z) // 4, 240); z[:f8] *= np.linspace(0, 1, f8); z[-f8:] *= np.linspace(1, 0, f8)
    sf.write(f[:-4] + '.wav', z.astype(np.float32), sr)
