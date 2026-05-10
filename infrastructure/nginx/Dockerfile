FROM nginx:1.25-alpine

# Security: chạy với non-root user
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear

# Copy config
COPY infrastructure/nginx/nginx.conf /etc/nginx/nginx.conf

# Tạo thư mục cho SSL certificates & certbot
RUN mkdir -p /etc/nginx/ssl /var/www/certbot /var/cache/nginx /var/log/nginx \
    && chown -R dealwear:dealwear /etc/nginx/ssl /var/www/certbot /var/cache/nginx /var/log/nginx /usr/share/nginx/html

# Switch to non-root user
USER dealwear

EXPOSE 8080 8443

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/nginx-health || exit 1

CMD ["nginx", "-g", "daemon off;"]
