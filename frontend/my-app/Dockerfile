# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files from the frontend directory
COPY frontend/my-app/package*.json ./

# Install dependencies (S6505: ignore scripts for security)
RUN npm ci --ignore-scripts

# Copy the rest of the frontend source code
COPY frontend/my-app/ .

# Build the application
RUN npm run build

# Stage 2: Serve with hardened Nginx
FROM nginx:1.25-alpine

# Create non-root user
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear

# Copy the build output from the previous stage
COPY --from=build /app/dist /usr/share/nginx/html

# Setup permissions for non-root
RUN chown -R dealwear:dealwear /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
    && touch /tmp/nginx.pid && chown dealwear:dealwear /tmp/nginx.pid

# Switch to non-root user
USER dealwear

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
