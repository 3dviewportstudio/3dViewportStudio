"""Añade la locución de data/voces.json a los vídeos ya renderizados, bajando la música mientras habla.

Uso: python scripts/add-voice.py <voz.onnx> <carpeta de salida> [id...]
Necesita ffmpeg y piper-tts. Voz usada: es_ES-davefx-medium (datos CC0), de rhasspy/piper-voices.
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path

from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
voice = PiperVoice.load(sys.argv[1])
out_dir = Path(sys.argv[2]).resolve()
lines_by_id = json.loads((ROOT / "data/voces.json").read_text())


def speak(text: str, path: Path, scale: float) -> float:
    with wave.open(str(path), "wb") as w:
        voice.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=scale))
    # Quita los silencios de los extremos para que cada frase entre en su sitio.
    trimmed = path.with_suffix(".t.wav")
    cut = "silenceremove=start_periods=1:start_threshold=-45dB"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"{cut},areverse,{cut},areverse", str(trimmed)], check=True)
    trimmed.replace(path)
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


for vid in sys.argv[3:] or lines_by_id:
    with tempfile.TemporaryDirectory() as tmp:
        args, chains = ["-i", str(ROOT / f"out/{vid}.mp4")], []
        for i, line in enumerate(lines_by_id[vid], 1):
            wav, scale = Path(tmp) / f"{i}.wav", 1.15
            while (length := speak(line["text"], wav, scale)) > line["max"]:
                scale -= 0.05
                if scale < 0.75:
                    raise SystemExit(f"{vid}: la frase {i} no cabe ({length:.2f} s): {line['text']}")
            print(f"{vid} {line['at']:5.2f}-{line['at'] + length:5.2f} x{scale:.2f} {line['text']}")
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
