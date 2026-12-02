FROM node:20-alpine

WORKDIR /app

# Install production dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy application source
COPY . .

# Ensure temp and private storage directories exist with node user ownership
RUN mkdir -p /app/public/temp /app/public/uploads/gallery /app/public/uploads/schemes /var/www/untawad-storage \
  && chown -R node:node /app /var/www/untawad-storage

USER node

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/index.js"]
