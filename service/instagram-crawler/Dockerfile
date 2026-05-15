FROM mcr.microsoft.com/playwright:v1.40.0-jammy

WORKDIR /app

COPY package*.json ./
RUN npm install

# Copy only necessary files
COPY src ./src
COPY prisma ./prisma
COPY tsconfig.json ./

# Generate Prisma client, build project, install browsers, and set permissions
RUN npx prisma generate && \
    npm run build && \
    npx playwright install chromium && \
    chown -R pwuser:pwuser /app

USER pwuser

CMD ["npm", "start"]
