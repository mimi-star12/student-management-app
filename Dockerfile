FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml ./
COPY src ./src
RUN mvn -B -ntp package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /workspace/target/web-1-0.0.1-SNAPSHOT.jar ./app.jar
EXPOSE 8080

CMD ["sh", "-ec", "export JWT_SECRET=\"${JWT_SECRET:-$(head -c 32 /dev/urandom | base64)}\"; exec java -jar /app/app.jar"]
