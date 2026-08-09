# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
WORKDIR /app/frontend/my-app

# Accept production variables during build
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
ARG VITE_AUTH_SERVICE_URL
ENV VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL
ARG VITE_OAUTH2_REDIRECT_URI
ENV VITE_OAUTH2_REDIRECT_URI=$VITE_OAUTH2_REDIRECT_URI
ARG VITE_RECAPTCHA_SITE_KEY
ENV VITE_RECAPTCHA_SITE_KEY=$VITE_RECAPTCHA_SITE_KEY

RUN npm ci --ignore-scripts
RUN npm run build

# Stage 2: Serve with hardened Nginx
FROM nginx:1.25-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear

# Copy the build output & Nginx config with React SPA try_files support
COPY --from=build /app/frontend/my-app/dist /usr/share/nginx/html
COPY frontend/my-app/nginx.conf /etc/nginx/conf.d/default.conf

# Setup permissions for non-root
RUN chown -R dealwear:dealwear /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
    && touch /tmp/nginx.pid && chown dealwear:dealwear /tmp/nginx.pid \
    && sed -i 's|/var/run/nginx.pid|/tmp/nginx.pid|g' /etc/nginx/nginx.conf
USER dealwear
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
