# Nido

Mensajería cifrada de extremo a extremo, sin número de teléfono ni registro. Sin dependencias.

```bash
npm start   # http://localhost:3000
npm test
npm run e2e  # dos navegadores en la misma sala; necesita Playwright y tarda algo más de un minuto
```

Cada sala es un enlace. La clave va detrás de `#`, que el navegador nunca envía al servidor.

Incluye: tiempo real, fotos, respuestas, reacciones, edición y borrado sin límite de tiempo, mensajes que se autodestruyen, mensajes programados, búsqueda, modo claro y oscuro.

## Aspecto

Cada persona es un huevo moteado distinto, dibujado a partir de su identificador, y la sala es el nido. Colores, letras y medidas están en las variables de `:root` en `public/index.html`. Las fuentes Gabarito y Atkinson Hyperlegible Next van en `public/fonts/` con su licencia libre (OFL).

## Límites de esta primera versión

- Los mensajes viven en memoria: al reiniciar el servidor se borran.
- Quien tenga el enlace entra en la sala y puede leerlo todo.
- Fuera de `localhost` necesita HTTPS (el cifrado del navegador lo exige).
- No hay llamadas, avisos con la app cerrada ni app de móvil.
