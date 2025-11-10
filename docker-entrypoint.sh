#!/bin/sh
set -e

# Default BACKEND_URL if not set
BACKEND_URL=${BACKEND_URL:-localhost:5001}

# Substitute environment variables in nginx config
envsubst '$BACKEND_URL' < /etc/nginx/nginx.conf > /tmp/nginx.conf
mv /tmp/nginx.conf /etc/nginx/nginx.conf

# Start nginx
exec nginx -g 'daemon off;'
