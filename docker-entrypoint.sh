#!/bin/sh
set -e

# Default BACKEND_URL if not set
BACKEND_URL=${BACKEND_URL:-backend:5001}

echo "Using BACKEND_URL: $BACKEND_URL"

# Create a temporary config with the substituted value
cat /etc/nginx/nginx.conf | sed "s|\${BACKEND_URL}|$BACKEND_URL|g" > /tmp/nginx.conf
mv /tmp/nginx.conf /etc/nginx/nginx.conf

echo "Nginx config substituted successfully"

# Validate nginx config
nginx -t

# Start nginx
exec nginx -g 'daemon off;'
