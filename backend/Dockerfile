# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
COPY .mvn ./.mvn
COPY mvnw* ./
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B clean package -DskipTests

FROM quay.io/wildfly/wildfly:34.0.0.Final-jdk17
USER root

ADD https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.4/postgresql-42.7.4.jar /tmp/postgresql.jar
RUN chmod 644 /tmp/postgresql.jar

COPY configure-wildfly.cli /tmp/configure-wildfly.cli
RUN /opt/jboss/wildfly/bin/jboss-cli.sh --file=/tmp/configure-wildfly.cli \
 && rm -f /tmp/postgresql.jar /tmp/configure-wildfly.cli \
 && chown -R jboss:root /opt/jboss/wildfly/standalone

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh \
 && chmod 755 /usr/local/bin/docker-entrypoint.sh

COPY --from=builder --chown=jboss:root /app/target/football-booking-1.0-SNAPSHOT.war /opt/jboss/wildfly/standalone/deployments/football-booking-1.0-SNAPSHOT.war

USER jboss
EXPOSE 8080

CMD ["/usr/local/bin/docker-entrypoint.sh"]
