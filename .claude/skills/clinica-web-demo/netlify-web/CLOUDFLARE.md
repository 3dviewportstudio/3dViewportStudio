# Dominio de la clínica con Cloudflare → web en Netlify (guía corta)

**El dominio debe estar a nombre de la clínica** (cuenta de Cloudflare de la clínica, o tú como colaborador con permiso solo de DNS).
Así, si un día dejáis de trabajar juntos, la clínica conserva su dominio.

1. **Comprar o traer el dominio** en Cloudflare (Domain Registration → Register / Transfer), con los datos de la clínica.
2. En **Netlify**, en el sitio de la clínica: *Domain management → Add a domain* → `www.clinica.es` (y `clinica.es`).
   Netlify te dice el destino (algo como `nombre-sitio.netlify.app`).
3. En **Cloudflare → DNS → Records**:
   - `CNAME` · nombre `www` · destino `nombre-sitio.netlify.app` · **Proxy: DNS only (nube gris)**.
   - Para el dominio sin `www`: `CNAME` · nombre `@` · destino `nombre-sitio.netlify.app` · DNS only (Cloudflare lo permite en la raíz).
   La nube gris deja que Netlify cree y renueve el certificado HTTPS. Si más adelante quieres el proxy de Cloudflare (nube naranja),
   pon SSL/TLS en **Full (strict)** antes.
4. Vuelve a Netlify: *HTTPS → Verify DNS* y espera al certificado (minutos u horas).
5. Si la clínica usa la API de citas: pon **todos** sus orígenes (la orden sustituye la lista, no añade)  
   `node backend-netlify/cli.mjs set-origins <slug> --origin https://www.clinica.es --origin https://clinica.es --origin https://nombre-sitio.netlify.app`
6. Email del dominio (si lo usan): no toques los registros `MX`/`TXT` que ya existan.
