# Build context = musee2046/ (the app imports ../data/*.json)
FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
COPY data /app/data
ARG VITE_DOCAGENT_URL=/api
ENV VITE_DOCAGENT_URL=$VITE_DOCAGENT_URL
RUN npm run build

FROM nginx:alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
