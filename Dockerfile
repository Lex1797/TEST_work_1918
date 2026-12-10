# syntax=docker/dockerfile:1

FROM node:20-alpine AS frontend
WORKDIR /frontend
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY tailwind.config.js postcss.config.js ./
COPY src ./src
COPY public ./public
RUN npm run build:client

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS backend
WORKDIR /source
COPY server/PersonalCalendar.Api.csproj ./server/
RUN dotnet restore ./server/PersonalCalendar.Api.csproj
COPY server/ ./server/
RUN dotnet publish ./server/PersonalCalendar.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=backend /app/publish ./
COPY --from=frontend /frontend/dist/public ./wwwroot
ENV ASPNETCORE_URLS=http://+:3000
EXPOSE 3000
ENTRYPOINT ["dotnet", "PersonalCalendar.Api.dll"]
