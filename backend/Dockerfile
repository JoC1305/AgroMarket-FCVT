# Imagen de la API de AgroMarket FCVT para desplegar como contenedor (Vercel, Render, etc.)
# Construcción: docker build -t agromarket-api backend/
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restaurar dependencias primero para aprovechar la caché de capas
COPY nuget.config ./
COPY API/Api.csproj API/
COPY Aplicacion/Aplicacion.csproj Aplicacion/
COPY Dominio/Dominio.csproj Dominio/
COPY Infraestructura/Infraestructura.csproj Infraestructura/
COPY backend.ServiceDefaults/backend.ServiceDefaults.csproj backend.ServiceDefaults/
RUN dotnet restore API/Api.csproj

COPY . .
RUN dotnet publish API/Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app .

# La plataforma indica el puerto en la variable PORT (por defecto 8080)
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080
CMD ["sh", "-c", "ASPNETCORE_HTTP_PORTS=${PORT:-8080} exec dotnet Api.dll"]
