FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

RUN mkdir -p /app/uploads /data
ENV NODE_ENV=production
ENV PORT=4000
ENV DATABASE_PATH=/data/kala.db

EXPOSE 4000

CMD ["npm", "run", "start:prod"]
