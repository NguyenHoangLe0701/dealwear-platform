# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files from the frontend directory
COPY frontend/my-app/package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the frontend source code
COPY frontend/my-app/ .

# Build the application
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
# Copy the build output from the previous stage
COPY --from=build /app/dist /usr/share/nginx/html

# Add nginx config to handle SPA routing if needed (optional but recommended)
# COPY frontend/my-app/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
