#!/bin/sh
set -e

echo "Starting nginx..."
nginx -t
echo "Config valid, starting nginx in foreground..."
exec nginx -g 'daemon off;'
