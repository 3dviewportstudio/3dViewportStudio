# Servidor de citas (versión automática) · LEEME

Extra para vender cuando una clínica dice que sí (~300 € de alta + 15 €/mes): reservas reales desde la web y recepción en la app de gestión. **No está desplegado.** Para producción, sigue [DEPLOY.md](DEPLOY.md).

## Probarlo en local (5 minutos)

```bash
cd .claude/skills/clinica-web-demo/backend
export DB_PATH=/tmp/citas-prueba.db NODE_OPTIONS=--disable-warning=ExperimentalWarning
node cli.js add-clinic centre-dental-la-serreta --email prueba@example.test \
  --origin http://127.0.0.1:5500 --allow-http          # apunta el token que sale
PORT=8787 node server.js                                  # en otra terminal
```
1. En una copia de `clinics/centre-dental-la-serreta.json` pon `"api_url": "http://127.0.0.1:8787"` y `"template": "equilibrium/bl"` (así no toca `_asignadas.json`), y genera: `python ../build.py copia.json /tmp/web && python ../build_app.py copia.json /tmp/web`.
2. Sirve la carpeta: `cd /tmp/web && python3 -m http.server 5500 --bind 127.0.0.1`.
3. Abre `http://127.0.0.1:5500/gestion.html` → Ajustes → Conectar (`http://127.0.0.1:8787` + token) → pon el horario.
4. Abre `http://127.0.0.1:5500/` → «Pedir cita» → reserva. Aparece en la app como «Pendiente (web)».

## Demo en vivo desde el móvil (misma wifi)
`node backend/demo-lunes.js [carpeta]` arranca la API (8787) y las webs (5500) **también en la IP local del PC** e imprime la dirección para el móvil, p. ej. `http://192.168.1.34:5500/`.
- En el móvil abre **esa dirección** (no los `.html` sueltos): la web usa sola el mismo host para la API (`IP:8787`), así que los huecos y las reservas son reales.
- Si abres un `.html` suelto en el móvil (o el PC no responde), «Pedir cita» pasa en 4 s al modo sin servidor: prepara el mensaje para llamar, y «Volver a intentarlo» recupera el modo normal.
- App de gestión en el móvil: Ajustes → Conectar con servidor → `http://IP-del-PC:8787` + token (se aceptan `http://` con IP privada solo para estas pruebas).
- Si el móvil no carga: PC y móvil en la misma wifi (no la de invitados) y permitir Node en el cortafuegos para redes privadas. Todo es local y con datos de prueba; al cerrar (Ctrl+C) deja de verse.

## Prueba automática

```bash
node backend/test/e2e.js        # desde la carpeta de la skill; capturas en backend/docs/capturas/
```
Arranca todo en puertos libres con una base de datos temporal, no envía emails y no llama a servicios externos. Debe terminar con `errores de consola [] fallos []`.

## Archivos

- `server.js`: servidor (API pública + administración, emails con Resend si hay clave, borrado automático).
- `cli.js`: alta de clínicas, token, orígenes, borrado, copia de seguridad.
- `Dockerfile`, `.env.example`: despliegue. Nunca subas `.env` ni la base de datos (están en `.gitignore`).
- `test/e2e.js`, `docs/capturas/`: prueba end-to-end y sus capturas.
- En la skill: `cita/api.*` (diálogo «Pedir cita» automático) y `cita/copiar.*` (el de siempre).
