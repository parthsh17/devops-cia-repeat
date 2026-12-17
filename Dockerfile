
FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY app.js database.js server.js ./
COPY public ./public

RUN mkdir -p /data

ENV PORT=5000
ENV DB_PATH=/data/chai_stall.db

EXPOSE 5000

CMD ["npm", "start"]
