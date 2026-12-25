# Voz y música: origen, licencias y uso

## Música (`public/audio/`)

Canciones reales, todas CC0 1.0 (dominio público): se pueden usar en anuncios y redes sin pagar ni citar al autor.
Licencia comprobada en la página de cada canción el 23-12-2026: https://creativecommons.org/publicdomain/zero/1.0/

| Archivo | Canción | Autor | Página | Trozo |
|---|---|---|---|---|
| `happy-dance.mp3` | Happy Dance (disco Power Pop!) | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/power-pop/happy-dance-2/ | desde 2:00,53 |
| `dance-robot.mp3` | Dance Robot ACTIVATE | Loyalty Freak Music | https://freemusicarchive.org/music/Loyalty_Freak_Music/ROLLER_DISCO_DANCE_DANCE/Loyalty_Freak_Music_-_ROLLER_DISCO_DANCE_DANCE_-_02_Dance_Robot_ACTIVATE/ | desde 2:02,55 |
| `bright-tenement.mp3` | Bright Tenement Skyline | John Bartmann | https://freemusicarchive.org/music/John_Bartmann/happy-trappy-positive-urban-beats/bright-tenement-skyline/ | desde 0:11,45, frenada de 121 a 120 pulsos por minuto |
| `retro-synths.mp3` | Retro Synths (disco Power Pop!) | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/power-pop/retro-synths/ (licencia comprobada el 24-12-2026) | desde 1:10,00 |

Los trozos duran 15,3 s, empiezan en un golpe fuerte y van a 120 pulsos por minuto: un golpe cada 15 fotogramas,
así los cambios de plano (`timing.ts`) caen con la música. Para otra canción, repite eso y apúntala en la tabla.

## Voz (`scripts/add-voice.py --voz`)

Voces sintéticas en español con zeta de España. No copian a ninguna persona concreta por encargo.

| Voz | De dónde sale | Licencia |
|---|---|---|
| `mateo` (la elegida) | Voice Studio 0.6.3 con el motor VoxCPM2, voz inventada a partir de una descripción | Apache 2.0, uso comercial permitido |
| `liam` (descartada) | ElevenLabs Multilingual v2, voz de catálogo Liam (`TX3LPaxmHKxFdv7VOQHJ`), generada a través de Composio | **Sin confirmar para uso comercial** (ver abajo) |
| `santa`, `alex`, `puck` | Kokoro 82M v1.0 (voces `em_santa`, `em_alex` y mezcla `em_alex` + `am_puck`) | Apache 2.0, uso comercial permitido |
| `davefx` | Piper `es_ES-davefx-medium` | Datos y modelo base CC0 según su ficha |

### Voz `mateo`

- **Origen**: https://github.com/debpalash/VoiceStudio con el motor `voxcpm2` (https://huggingface.co/openbmb/VoxCPM2). El motor de serie de Voice Studio (OmniVoice) no permite uso comercial: no usarlo.
- **No imita a nadie**: se creó con el texto "年轻男性，西班牙马德里口音，自然、开朗、亲切，像在和朋友聊天" (chico joven, acento de Madrid, natural, alegre y cercano), semilla 10.
  La primera grabación, `referencia.flac`, sirve de modelo para que todas las frases suenen a la misma persona.
- **Grabaciones**: una por frase en `public/voz/mateo/`, con el nombre de `audio` en `data/voces.json`. Se pueden subir a git.
- **Ajustes**: `language=es`, `num_step=10`, `effect_preset=raw`. Se graban varias tomas y se elige la que dice bien todas las palabras y la zeta.
- **Aviso**: la ficha de VoxCPM2 pide señalar que el audio está hecho con IA. Al publicar, activa la etiqueta de contenido con IA de la red social.

### Voz `liam`

- **Permiso**: ElevenLabs permite el uso comercial a quien tiene un plan de pago suyo (https://elevenlabs.io/terms-of-use, 24-12-2026).
  Estas grabaciones se pagaron a través de Composio y no hemos encontrado un texto que diga que ese permiso nos llega.
  Antes de publicar: confirmarlo por escrito o volver a generarlas con un plan de pago propio.
- **Grabaciones**: una por frase en `voz/`, con el nombre de `audio` en `data/voces.json`. No están en git porque el repositorio es público.
- **Ajustes**: stability 0.4, similarity_boost 0.75, style 0.2, use_speaker_boost.
- **Zeta**: la voz es de origen inglés y lee z y c como s. Se fuerza escribiendo `θ`: `luθ`, `a-θul`, `a-θero`, `u ese be θe`.

## Hacer un vídeo

Carpeta de modelos (no está en git; las voces `mateo` y `liam` no la usan): `kokoro-v1.0.onnx`, `voices-v1.0.bin` y, para `davefx`, su `.onnx` y `.onnx.json`.

```
node scripts/render.mjs --data=data/ejemplos.json --only=ejemplo-mochilunga
python scripts/add-voice.py <modelos> out/final ejemplo-mochilunga --voz mateo
```

El resultado sale a -14 LUFS con picos por debajo de -1 dBTP. `--solo-audio` saca solo el sonido para probar.
`MIXES`, en `scripts/add-voice.py`, deja la música más presente en `ejemplo-perfumbra`, la sube en sus pausas y le aclara el tono para que se oiga en el móvil; los demás usan los valores de siempre.
