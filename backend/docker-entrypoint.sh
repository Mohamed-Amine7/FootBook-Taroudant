#!/bin/sh
set -e

DB_HOST="${DB_HOST:-db}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-football_booking}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-postgres}"

exec /opt/jboss/wildfly/bin/standalone.sh \
  -b 0.0.0.0 \
  "-Ddb.url=jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}" \
  "-Ddb.user=${DB_USER}" \
  "-Ddb.password=${DB_PASSWORD}"
