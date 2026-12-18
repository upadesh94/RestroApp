FROM gradle:8.12-jdk17 AS builder
WORKDIR /app
COPY . .
RUN gradle installDist --no-daemon

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /app/build/install/dineloop-backend /app
EXPOSE 8080
CMD ["/app/bin/dineloop-backend"]
