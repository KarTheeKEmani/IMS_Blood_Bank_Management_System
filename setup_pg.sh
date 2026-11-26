#!/bin/bash
set -e

CONF_FILE="/etc/postgresql/18/main/postgresql.conf"
HBA_FILE="/etc/postgresql/18/main/pg_hba.conf"

sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" "$CONF_FILE" || true
grep -q "listen_addresses = '*'" "$CONF_FILE" || echo "listen_addresses = '*'" >> "$CONF_FILE"

echo "host all all 0.0.0.0/0 scram-sha-256" >> "$HBA_FILE"
echo "host all all ::/0 scram-sha-256" >> "$HBA_FILE"

service postgresql restart

echo "PostgreSQL configured to listen on all interfaces!"
