#!/bin/sh

# Default BACKEND_URL if not set, and trim whitespace
BACKEND_URL=$(echo "${BACKEND_URL:-backend:5001}" | xargs)

echo "=== Starting Nginx Entrypoint ==="
echo "Using BACKEND_URL: $BACKEND_URL"

# Create a temporary config with the substituted value
echo "Substituting BACKEND_URL in nginx config..."
if ! cat /etc/nginx/nginx.conf | sed "s|\${BACKEND_URL}|$BACKEND_URL|g" > /tmp/nginx.conf; then
  echo "ERROR: Failed to substitute BACKEND_URL in config"
  exit 1
fi

if ! mv /tmp/nginx.conf /etc/nginx/nginx.conf; then
  echo "ERROR: Failed to move nginx config"
  exit 1
fi

echo "Nginx config substituted successfully"

# Validate nginx config
echo "Testing nginx configuration..."
if ! nginx -t 2>&1; then
  echo "ERROR: Nginx configuration test failed"
  cat /etc/nginx/nginx.conf
  exit 1
fi

echo "=== Starting Nginx ==="
# Start nginx and capture any errors
nginx -g 'daemon off;' 2>&1 &
NGINX_PID=$!

# Wait for nginx to start
sleep 2

# Check if nginx is still running
if ! kill -0 $NGINX_PID 2>/dev/null; then
  echo "ERROR: Nginx process exited immediately"
  exit 1
fi

echo "Nginx started successfully with PID $NGINX_PID"

# Wait for the process
wait $NGINX_PID
