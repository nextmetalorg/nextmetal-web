#!/bin/sh
set -euo pipefail

# Dump the Neon database to a SQL file.
# Usage: NEON_DATABASE_URL=... ./scripts/export-neon.sh [output.sql]

: "${NEON_DATABASE_URL:?NEON_DATABASE_URL is required}"
OUTPUT_FILE="${1:-neon-dump.sql}"

pg_dump --no-owner --no-acl "$NEON_DATABASE_URL" > "$OUTPUT_FILE"
