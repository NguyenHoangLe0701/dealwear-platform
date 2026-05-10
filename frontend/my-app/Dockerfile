# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci --ignore-scripts
RUN npm run build -w frontend/my-app

# Stage 2: Serve with hardened Nginx
FROM nginx:1.25-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear
COPY --from=build /app/frontend/my-app/dist /usr/share/nginx/html
RUN chown -R dealwear:dealwear /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
    && touch /tmp/nginx.pid && chown dealwear:dealwear /tmp/nginx.pid
USER dealwear
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
