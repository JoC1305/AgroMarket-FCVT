# Imagen del frontend de AgroMarket FCVT (React + Vite servido con nginx)
# La URL de la API queda fija al compilar: docker build --build-arg VITE_API_URL=http://localhost:5005/api frontend/
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
# --ignore-scripts: no se ejecutan scripts de instalación de dependencias
RUN npm ci --ignore-scripts

COPY . .
ARG VITE_API_URL=http://localhost:5005/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine AS final
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
