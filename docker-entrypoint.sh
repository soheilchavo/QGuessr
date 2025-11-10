#!/bin/sh
set -ex

# Default BACKEND_URL if not set, and trim whitespace
BACKEND_URL=$(echo "${BACKEND_URL:-backend:5001}" | xargs)

echo "=== Starting Nginx Entrypoint ==="
echo "Using BACKEND_URL: $BACKEND_URL"

# Create a temporary config with the substituted value
echo "Substituting BACKEND_URL in nginx config..."
cat /etc/nginx/nginx.conf | sed "s|\${BACKEND_URL}|$BACKEND_URL|g" > /tmp/nginx.conf
mv /tmp/nginx.conf /etc/nginx/nginx.conf

echo "Nginx config substituted successfully"

# Validate nginx config
echo "Testing nginx configuration..."
nginx -t

echo "=== Starting Nginx ==="
# Start nginx
exec nginx -g 'daemon off;'
