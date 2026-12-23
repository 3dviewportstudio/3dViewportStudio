"""Añade la locución de data/voces.json a los vídeos ya renderizados, bajando la música mientras habla.

Uso: python scripts/add-voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <carpeta de salida> [id...]
Necesita ffmpeg, kokoro-onnx, pyworld y soundfile. Voz: em_alex de Kokoro (licencia Apache 2.0),
con pronunciación de España (idioma "es": distingue la z y la c de la s).
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np
import pyworld
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
voice = Kokoro(sys.argv[1], sys.argv[2])
out_dir = Path(sys.argv[3]).resolve()
lines_by_id = json.loads((ROOT / "data/voces.json").read_text())


def cheer(audio: np.ndarray, rate: int, up: float = 1.0, range_: float = 1.3) -> np.ndarray:
    """Sube un poco el tono (en semitonos) y exagera la entonación para que suene más alegre."""
    x = audio.astype(np.float64)
    f0, t = pyworld.harvest(x, rate, f0_floor=65, f0_ceil=400)
    spectrum, noise = pyworld.cheaptrick(x, f0, t, rate), pyworld.d4c(x, f0, t, rate)
    voiced = f0 > 0
    middle = np.median(f0[voiced])
    f0[voiced] = middle * (f0[voiced] / middle) ** range_ * 2 ** (up / 12)
    return pyworld.synthesize(f0, spectrum, noise, rate)


def speak(text: str, path: Path, speed: float) -> float:
    audio, rate = voice.create(text, voice="em_alex", speed=speed, lang="es")
    sf.write(path, cheer(audio, rate), rate, subtype="PCM_16")
    # Quita los silencios de los extremos para que cada frase entre en su sitio.
    trimmed = path.with_suffix(".t.wav")
    cut = "silenceremove=start_periods=1:start_threshold=-45dB"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"{cut},areverse,{cut},areverse", str(trimmed)], check=True)
    trimmed.replace(path)
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


for vid in sys.argv[4:] or lines_by_id:
    with tempfile.TemporaryDirectory() as tmp:
        args, chains = ["-i", str(ROOT / f"out/{vid}.mp4")], []
        for i, line in enumerate(lines_by_id[vid], 1):
            wav, speed = Path(tmp) / f"{i}.wav", 1.05
            while (length := speak(line["text"], wav, speed)) > line["max"]:
                speed += 0.05
                if speed > 1.4:
                    raise SystemExit(f"{vid}: la frase {i} no cabe ({length:.2f} s): {line['text']}")
            print(f"{vid} {line['at']:5.2f}-{line['at'] + length:5.2f} x{speed:.2f} {line['text']}")
            args += ["-i", str(wav)]
            chains.append(f"[{i}:a]aresample=44100,adelay={int(line['at'] * 1000)}:all=1[l{i}]")
        n = len(chains)
        chains += [
            "".join(f"[l{i}]" for i in range(1, n + 1)) + f"amix={n}:normalize=0:duration=longest,highpass=f=80,"
            "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-2:LRA=7,"
            "aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur=15,asplit[v][key]",
            "[0:a]volume=-7dB[m];[m][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=250[duck]",
            "[duck][v]amix=2:normalize=0:duration=first,volume=2dB,alimiter=limit=0.8:level=0,atrim=0:15[a]",
        ]
        out_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", *args, "-filter_complex", ";".join(chains), "-map", "0:v", "-map", "[a]",
             "-c:v", "libx264", "-b:v", "8000k", "-maxrate", "10000k", "-bufsize", "16000k", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out_dir / f"{vid}.mp4")], check=True)
