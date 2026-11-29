# API image. Development dependencies are kept so migrate and seed can run inside it.
FROM node:24-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

USER node
EXPOSE 5000
CMD ["sh", "docker-start.sh"]
