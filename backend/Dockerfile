FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/src ./src
COPY database /database

RUN mkdir -p /app/uploads
USER node

EXPOSE 5000
CMD ["node", "src/app.js"]
