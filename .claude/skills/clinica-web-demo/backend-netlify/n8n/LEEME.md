# n8n: aviso a la clínica y recordatorio 24 h antes (plantilla)

`citas-aviso-recordatorio.json` es un flujo de ejemplo. **No envía nada**: los dos nodos de email vienen **desactivados**.

## Qué hace
1. **Webhook** recibe `cita.creada` desde la API (`N8N_WEBHOOK_URL`) cuando alguien pide cita en la web.
2. Comprueba la **firma HMAC** (`X-Citas-Firma = sha256=HMAC(secreto, X-Citas-Ts + "." + cuerpo)`) y que tenga menos de 5 min.
3. Email a la clínica: «Nueva reserva web…» (sin datos del paciente: se ven en la app de gestión).
4. Si faltan más de 26 h y el paciente dejó email: **espera** hasta 24 h antes, **pregunta a la API** si la cita sigue activa
   (petición firmada) y, si sigue, manda el **recordatorio** al paciente.

## Ponerlo en marcha
1. En n8n: *Workflows → Import from file* → `citas-aviso-recordatorio.json`.
2. Genera un secreto largo (p. ej. `openssl rand -hex 32`). Pégalo en el nodo **Calcular firma** (campo *Secret*) y en el código
   del nodo **Firmar comprobación** (`PEGA_AQUI_N8N_HMAC_SECRET`), y en Netlify como `N8N_HMAC_SECRET`.
3. En el nodo **¿Sigue la cita?** cambia `https://TU-API.netlify.app` por la URL de tu API.
4. Copia la *Production URL* del nodo **Webhook citas** a Netlify como `N8N_WEBHOOK_URL`.
5. n8n autoalojado: el nodo de código usa `crypto`; arranca n8n con `NODE_FUNCTION_ALLOW_BUILTIN=crypto`.
6. Cuando quieras enviar de verdad: crea la credencial SMTP de la clínica, asígnala a los dos nodos de email y **actívalos**.
   Prueba antes con tu propio email.

## RGPD
n8n recibe nombre, teléfono y email del paciente: es **encargado del tratamiento**. Usa n8n en la UE (n8n Cloud en Frankfurt o tu
servidor en la UE), no guardes ejecuciones correctas (ya viene `saveDataSuccessExecution: none`) y menciona el servicio de email en
la información de privacidad.
