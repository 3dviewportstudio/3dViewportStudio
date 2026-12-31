# Nido

Mensajería cifrada de extremo a extremo, sin número de teléfono ni registro. Sin dependencias.

```bash
npm start   # http://localhost:3000
npm test
```

Cada sala es un enlace. La clave va detrás de `#`, que el navegador nunca envía al servidor.

Incluye: tiempo real, fotos, respuestas, reacciones, edición y borrado sin límite de tiempo, mensajes que se autodestruyen, mensajes programados, búsqueda, modo claro y oscuro.

## Límites de esta primera versión

- Los mensajes viven en memoria: al reiniciar el servidor se borran.
- Quien tenga el enlace entra en la sala y puede leerlo todo.
- Fuera de `localhost` necesita HTTPS (el cifrado del navegador lo exige).
- No hay llamadas, avisos con la app cerrada ni app de móvil.
