#!/usr/bin/env bash
# Postgres 16 local y temporal para las pruebas (simula Supabase: roles anon y authenticated).
#   source test/pg-local.sh start   -> exporta DATABASE_URL y PGSSL=disable
#   bash   test/pg-local.sh stop
set -e
BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); DIR=${PGTEST_DIR:-/tmp/pgtest-citas}; PORT=${PGTEST_PORT:-55432}
as_pg() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
if [ "${1:-start}" = stop ]; then as_pg "$BIN/pg_ctl" -D "$DIR" -m fast stop >/dev/null 2>&1 || true; rm -rf "$DIR"; return 0 2>/dev/null || exit 0; fi
as_pg "$BIN/pg_ctl" -D "$DIR" -m fast stop >/dev/null 2>&1 || true; rm -rf "$DIR"; mkdir -p "$DIR"; [ "$(id -u)" = 0 ] && chown postgres "$DIR"
as_pg "$BIN/initdb" -D "$DIR" -U postgres -A trust >/dev/null
as_pg "$BIN/pg_ctl" -D "$DIR" -o "-p $PORT -k /tmp -c listen_addresses=127.0.0.1" -l "$DIR/log" -w start >/dev/null
psql -q -h 127.0.0.1 -p $PORT -U postgres -c "create role anon nologin" -c "create role authenticated nologin" -c "create database citas" >/dev/null
export DATABASE_URL="postgres://postgres@127.0.0.1:$PORT/citas" PGSSL=disable
echo "Postgres de prueba en $DATABASE_URL"
