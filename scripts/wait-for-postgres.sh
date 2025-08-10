#!/bin/sh
set -e
host="$POSTGRES_HOST"
port="${POSTGRES_PORT:-5432}"
while ! nc -z "$host" "$port"; do
  echo "Waiting for postgres..."
  sleep 1
done
