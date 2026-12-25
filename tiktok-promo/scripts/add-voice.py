"""Pone voz y música a los vídeos ya renderizados. La música baja sola cuando se habla.

Uso: python scripts/add-voice.py <carpeta de modelos> <carpeta de salida> [id...] [--solo-audio] [--voz nombre]
Las voces "mateo" y "liam" usan grabaciones ya hechas; las demás se generan con kokoro-onnx o piper-tts.
Necesita ffmpeg, numpy y soundfile.
Frases y momentos: data/voces.json. Música: musicPath de data/ejemplos.json. Voces y licencias: AUDIO.md.
"""
import argparse, json, re, subprocess, tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
RATE, SECONDS = 48000, 15.0
LOUDNESS, PEAK = -14.0, -1.5  # LUFS y dBTP del resultado
VOICE_LUFS, MUSIC_LUFS, DUCK_DB = -15.0, -17.0, -12.0  # antes del ajuste final
# Mezcla propia de un vídeo: cuánto baja la música, pausa mínima (s) para que suba, lo que tarda en subir, cuánto antes de la frase ya está baja, fundido final y pausas dentro de una frase.
MIX = {"duck": DUCK_DB, "gap": 0.7, "rise": 0.35, "lead": 0.0, "fade": 0.4, "rests": [], "eq": "anull"}
MIXES = {"ejemplo-perfumbra": {"duck": -8.0, "gap": 0.25, "rise": 0.12, "lead": 0.08, "fade": 0.15, "rests": [(12.25, 13.15)], "eq": "bass=g=-5:f=150,equalizer=f=1500:t=q:w=0.7:g=3"}}

# Files: carpeta con una grabación por frase ("audio" en voces.json). Kokoro: mezcla de timbres de la propia librería. Piper: archivo del modelo.
VOICES = {
    "mateo": {"files": "public/voz/mateo"},
    "liam": {"files": "voz"},
    "santa": {"kokoro": {"em_santa": 1.0}},
    "alex": {"kokoro": {"em_alex": 1.0}},
    "puck": {"kokoro": {"em_alex": 0.65, "am_puck": 0.35}},
    "davefx": {"piper": "es_ES-davefx-medium.onnx"},
}


def ffmpeg(*args: str) -> str:
    return subprocess.run(["ffmpeg", "-y", "-hide_banner", "-nostats", *args], check=True, capture_output=True, text=True).stderr


def filtered(audio: np.ndarray, rate: int, chain: str) -> np.ndarray:
    """Pasa el audio por filtros de ffmpeg y lo devuelve a 48 kHz."""
    with tempfile.TemporaryDirectory() as tmp:
        a, b = f"{tmp}/a.wav", f"{tmp}/b.wav"
        sf.write(a, audio, rate, subtype="FLOAT")
        ffmpeg("-i", a, "-af", f"{chain},aresample={RATE}", "-c:a", "pcm_f32le", b)
        return sf.read(b, dtype="float64", always_2d=True)[0]


def measure(audio: np.ndarray) -> tuple[float, float]:
    """Volumen (LUFS) y pico real (dBTP)."""
    with tempfile.TemporaryDirectory() as tmp:
        sf.write(f"{tmp}/a.wav", audio, RATE, subtype="FLOAT")
        log = ffmpeg("-i", f"{tmp}/a.wav", "-af", "ebur128=peak=true", "-f", "null", "-").split("Summary:")[1]
    return float(re.search(r"I:\s+(\S+) LUFS", log)[1]), float(re.search(r"Peak:\s+(\S+) dBFS", log)[1])


def gain(db: float) -> float:
    return 10 ** (db / 20)


def make_speaker(name: str, models: Path):
    preset = VOICES[name]
    if "files" in preset:

        def read(line: dict, speed: float):
            audio, rate = sf.read(ROOT / preset["files"] / line["audio"])
            return (audio if speed == 1 else filtered(audio, rate, f"atempo={speed}")[:, 0]), (rate if speed == 1 else RATE)

        return read, 1.0
    if "piper" in preset:
        from piper_tts import PiperVoice, SynthesisConfig

        piper = PiperVoice.load(str(models / preset["piper"]))

        def speak(line: dict, speed: float):
            config = SynthesisConfig(length_scale=1 / speed)
            return np.concatenate([c.audio_float_array for c in piper.synthesize(line["text"], config)]), piper.config.sample_rate

        return speak, 1.05
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
    style = sum(kokoro.get_voice_style(v) * weight for v, weight in preset["kokoro"].items())
    return lambda line, speed: kokoro.create(line["text"], voice=style, speed=speed, lang="es"), 1.05


def voice_track(lines: list[dict], speaker) -> tuple[np.ndarray, list[tuple[float, float]]]:
    speak, base_speed = speaker
    track, spans = np.zeros((int(SECONDS * RATE), 1)), []
    trim = "silenceremove=start_periods=1:start_threshold=-45dB"
    for line in lines:
        speed = base_speed
        while True:
            audio, rate = speak(line, speed)
            audio = filtered(audio, rate, f"{trim},areverse,{trim},areverse,afade=t=in:d=0.005")
            length = len(audio) / RATE
            if length <= line["max"]:
                break
            speed += 0.05
            if speed > 1.3:
                raise SystemExit(f"No cabe ({length:.2f} s): {line['text']}")
        start = int(line["at"] * RATE)
        end = min(start + len(audio), len(track))
        track[start:end] += audio[: end - start]
        spans.append((line["at"], line["at"] + length))
        print(f"  {line['at']:5.2f}-{line['at'] + length:5.2f} x{speed:.2f} {line['text']}")
    # Quita graves de fondo, iguala un poco las frases y suaviza las eses.
    track = filtered(track, RATE, "highpass=f=80,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,deesser=i=0.3")
    return track * gain(VOICE_LUFS - measure(track)[0]), spans


def duck_curve(spans: list[tuple[float, float]], how: dict = MIX) -> np.ndarray:
    """Volumen de la música: baja justo antes de cada frase y sube con suavidad después."""
    for a, b in how["rests"]:
        spans = [s for x, y in spans for s in ([(x, a), (b, y)] if x < a and b < y else [(x, y)])]
    down, gap = how["duck"], how["gap"]
    points = [(0.0, 0.0)]
    for i, (start, end) in enumerate(spans):
        if i == 0 or start - spans[i - 1][1] > gap:  # si la pausa es corta, la música no sube
            start -= how["lead"]
            points += [(max(start - 0.15, points[-1][0]), 0.0), (max(start, 0.01), down)]
        if i == len(spans) - 1 or spans[i + 1][0] - end > gap:
            points += [(end + 0.05, down), (end + 0.05 + how["rise"], 0.0)]
    t, db = zip(*points)
    return gain(np.interp(np.arange(int(SECONDS * RATE)) / RATE, t, db))[:, None]


def mix(lines: list[dict], speaker, music_path: Path, how: dict = MIX) -> np.ndarray:
    voice, spans = voice_track(lines, speaker)
    data, rate = sf.read(music_path, always_2d=True)
    music = filtered(data, rate, how["eq"])[: int(SECONDS * RATE)]
    if len(music) < int(SECONDS * RATE):
        raise SystemExit(f"{music_path.name} dura menos de {SECONDS:.0f} s")
    music = music * gain(MUSIC_LUFS - measure(music)[0]) * duck_curve(spans, how)
    fade = int(how["fade"] * RATE)
    music[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
    out = voice + music
    # Dos vueltas: el limitador resta algo de volumen y la segunda lo compensa.
    boost = LOUDNESS - measure(out)[0]
    for _ in range(3):
        done = filtered(out * gain(boost), RATE, f"aresample=192000,alimiter=limit={gain(PEAK - 0.5):.4f}:attack=3:release=60:level=0:latency=1")
        boost += LOUDNESS - measure(done)[0]
    return done[: int(SECONDS * RATE)]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("models", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--voz", choices=VOICES, default="mateo")
    parser.add_argument("--musica", type=Path, help="otra música, solo para probar")
    parser.add_argument("--solo-audio", action="store_true", help="saca un mp3 sin vídeo")
    args = parser.parse_args()
    lines_by_id = json.loads((ROOT / "data/voces.json").read_text())
    products = {p["id"]: p for p in json.loads((ROOT / "data/ejemplos.json").read_text())}
    speaker = make_speaker(args.voz, args.models)
    args.out.mkdir(parents=True, exist_ok=True)
    for vid in args.ids or lines_by_id:
        print(vid)
        audio = mix(lines_by_id[vid], speaker, args.musica or ROOT / "public" / products[vid]["musicPath"], MIXES.get(vid, MIX))
        with tempfile.TemporaryDirectory() as tmp:
            wav = f"{tmp}/a.wav"
            sf.write(wav, audio, RATE, subtype="PCM_24")
            if args.solo_audio:
                target = args.out / f"{vid}.mp3"
                ffmpeg("-i", wav, "-b:a", "256k", str(target))
            else:
                target = args.out / f"{vid}.mp4"
                ffmpeg("-i", str(ROOT / f"out/{vid}.mp4"), "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                       "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(target))
        loud, peak = measure(audio)
        print(f"  {target}  {loud:.1f} LUFS, pico {peak:.1f} dBTP")
