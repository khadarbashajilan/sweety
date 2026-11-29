# Client image: build the static files, then serve them with nginx.
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# Vite reads these at build time, not when the container runs.
ARG VITE_API_URL=http://localhost:5000/api
ARG VITE_APP_TZ=Asia/Kolkata
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
