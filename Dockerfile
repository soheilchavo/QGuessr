# Frontend Dockerfile - Multi-stage build
# Stage 1: Build the React app
FROM node:18-alpine AS builder

WORKDIR /app

# Build-time argument for API URL
ARG REACT_APP_API_BASE_URL=http://localhost:5001/api

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the app with environment variable
RUN REACT_APP_API_BASE_URL=$REACT_APP_API_BASE_URL npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Install envsubst (for variable substitution)
RUN apk add --no-cache gettext

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy entrypoint script
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Copy built app from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Expose port
EXPOSE 3000

# Start with entrypoint script
ENTRYPOINT ["/docker-entrypoint.sh"]
