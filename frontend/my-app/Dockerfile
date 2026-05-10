# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
WORKDIR /app/frontend/my-app
RUN npm ci --ignore-scripts
RUN npm run build

# Stage 2: Serve with hardened Nginx
FROM nginx:1.25-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear

# Copy the build output
COPY --from=build /app/frontend/my-app/dist /usr/share/nginx/html

# Setup permissions for non-root
RUN chown -R dealwear:dealwear /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
    && touch /tmp/nginx.pid && chown dealwear:dealwear /tmp/nginx.pid

USER dealwear
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
