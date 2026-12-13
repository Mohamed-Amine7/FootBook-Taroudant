#!/bin/sh
set -e

DB_HOST="${DB_HOST:-db}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-football_booking}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-postgres}"

export JAVA_OPTS="${JAVA_OPTS:--Xms64m -Xmx180m -XX:MetaspaceSize=64m -XX:MaxMetaspaceSize=192m -Xss256k -XX:ActiveProcessorCount=2 -XX:+UseSerialGC -Djava.net.preferIPv4Stack=true -Djava.awt.headless=true -Djava.security.manager=allow}"

exec /opt/jboss/wildfly/bin/standalone.sh \
  -b 0.0.0.0 \
  "-Ddb.url=jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}" \
  "-Ddb.user=${DB_USER}" \
  "-Ddb.password=${DB_PASSWORD}"
