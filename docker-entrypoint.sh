#!/bin/sh
set -e

# Set default BACKEND_URL if not provided
export BACKEND_URL="${BACKEND_URL:-backend:5001}"

echo "======================================"
echo "Starting Nginx Container"
echo "BACKEND_URL: $BACKEND_URL"
echo "======================================"

# Use envsubst to substitute variables in the nginx config template
echo "Generating nginx config from template..."
envsubst '${BACKEND_URL}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

echo "Validating nginx config..."
if ! nginx -t; then
  echo "ERROR: Nginx configuration validation failed!"
  cat /etc/nginx/nginx.conf
  exit 1
fi

echo "Configuration valid. Starting nginx..."
echo "======================================"

# Start nginx in foreground
exec nginx -g 'daemon off;'
