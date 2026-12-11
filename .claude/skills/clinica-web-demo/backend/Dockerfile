# Servidor de citas (versión automática). Sin dependencias npm: solo Node 22 (node:sqlite necesita 22.13 o superior).
FROM node:22-alpine
WORKDIR /app
COPY server.js cli.js ./
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0 DB_PATH=/data/citas.db REQUIRE_HTTPS=1 TRUST_PROXY=1 \
    NODE_OPTIONS=--disable-warning=ExperimentalWarning
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/health || exit 1
CMD ["node", "server.js"]
