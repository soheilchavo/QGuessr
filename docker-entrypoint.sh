#!/bin/sh
set -e

# Trim whitespace from BACKEND_URL
BACKEND_URL=$(echo "${BACKEND_URL:-backend:5001}" | tr -d ' ')

echo "Starting Nginx with BACKEND_URL: $BACKEND_URL"

# Substitute BACKEND_URL in config
sed -i "s|\${BACKEND_URL}|$BACKEND_URL|g" /etc/nginx/nginx.conf

# Validate config
nginx -t || {
  echo "ERROR: Nginx config validation failed"
  exit 1
}

echo "Config validated successfully, starting nginx..."

# Start nginx in foreground
exec nginx -g 'daemon off;'
