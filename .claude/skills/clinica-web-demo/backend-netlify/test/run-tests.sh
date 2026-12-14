#!/usr/bin/env bash
# Todas las pruebas de la versión Netlify + Supabase contra un Postgres 16 local temporal (no usa Supabase ni Netlify reales):
#   1) pruebas propias (RLS, función de Netlify, reservas simultáneas, avisos firmados a n8n, purga)
#   2) el e2e COMPLETO del backend original (backend/test/e2e.js) contra esta implementación (web + app con Playwright)
# bash test/run-tests.sh [dir_capturas]
set -e
cd "$(dirname "$0")/.."
source test/pg-local.sh start
trap 'bash test/pg-local.sh stop' EXIT
node cli.mjs schema
node test/unit.mjs | grep -v '"ev"'
psql -q "$DATABASE_URL" -c "drop schema public cascade" -c "create schema public" -c "grant all on schema public to public"
node cli.mjs schema >/dev/null
E2E_IMPL=netlify node ../backend/test/e2e.js "${1:-/tmp/e2e-netlify}" | grep -E 'FALLO|errores de consola'
