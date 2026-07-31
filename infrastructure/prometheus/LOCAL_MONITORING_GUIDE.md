# Local Monitoring & Observability Guide

This document details the monitoring mechanisms used in the DealWear Platform and provides instructions on how to spin up the monitoring stack in your Local Development environment, independent of Production.

> [!IMPORTANT]
> The entire Monitoring stack (Prometheus, Grafana, Zipkin) has been decoupled from the Production configuration (`docker-compose.prod.yml`) in the default setup.
> **Reason:** These tools are highly memory-intensive. They should be run locally for debugging, or deployed to a dedicated monitoring server. Running them alongside backend services on a resource-constrained VPS is strictly discouraged unless explicitly configured.

---

## 1. Current Monitoring Architecture

The system is designed following Cloud-Native observability standards, divided into three main pillars:

### A. Metrics (Data Collection)
- **Tooling:** Spring Boot Actuator & Micrometer Prometheus Registry.
- **How it works:** All Microservices (Gateway, Auth, Product, Notification, Affiliate) automatically measure vital health metrics such as RAM, CPU usage, HTTP request counts, and API latency. These metrics are exposed at the `/actuator/prometheus` endpoint.
- **Security:** At the API Gateway level, the `/actuator/**` path is configured to **block all public internet traffic**. Only internal IP ranges (e.g., `10.x.x.x` or `127.0.0.1`) are permitted to access the metrics.

### B. Distributed Tracing (Request Tracking)
- **Tooling:** Micrometer Tracing & Zipkin.
- **How it works:** A unique Trace ID is assigned to each user request from the moment it hits the API Gateway until it traverses through internal microservices. This allows developers to pinpoint exactly which service is causing latency.
- **Current Status:** Currently **DISABLED** (`management.tracing.enabled=false`) by default to conserve RAM and prevent request timeouts in case the Zipkin server crashes.

### C. Collector & Dashboard (Analysis & Visualization)
- **Tooling:** Prometheus (Data Scraper) and Grafana (Data Visualization).
- **Current Status:** Kept separate from Production. A dedicated configuration file is provided at `docker-compose.monitoring.yml`.

---

## 2. Enabling Monitoring in Local Environment

To monitor the system while writing code, follow these steps:

### Step 1: Start the Backend System
Boot up the backend system as you normally would (via Docker or your IDE).
- Running via Docker:
  ```bash
  docker-compose -f docker-compose.yml up -d
  ```

### Step 2: Configure Prometheus Targets
Open the file `infrastructure/prometheus/prometheus.yml`. 
Adjust the configuration based on how you launched the backend in Step 1:

- **If you ran the Backend using Docker Compose:** Keep the container names in the `targets` array as is (e.g., `api-gateway:8080`, `auth-service:8082`).
- **If you ran the Backend directly from your IDE (IntelliJ/Eclipse):** Change the container names to `host.docker.internal` so Docker can route traffic back to your host machine (e.g., `host.docker.internal:8080`).

> [!TIP]
> Correct IP configuration is crucial. If the target is incorrect, Prometheus will fail to discover your services and scrape the metrics.

### Step 3: Start the Monitoring Stack
Open a terminal at the root of the project and execute:
```bash
docker-compose -f docker-compose.monitoring.yml up -d
```
This will pull the Prometheus and Grafana images and connect them to the `dw-prod_default` network (the backend network) to begin collecting data.

---

## 3. Accessing the Dashboards

Once the containers report a status of `Up`, you can access the following URLs in your browser:

### 📈 Grafana (Visual Dashboards)
- **URL:** [http://localhost:3000](http://localhost:3000)
- **Credentials:** `admin` / `admin` (You can change this or click Skip upon first login).
- **Usage Guide:** 
  1. Navigate to **Connections > Data Sources**, and add **Prometheus**.
  2. In the HTTP URL field, enter: `http://prometheus-local:9090` (the name of the Prometheus container). Scroll down and click *Save & Test*.
  3. Navigate to **Dashboards > Import**, and enter ID `4701` (Popular Spring Boot Dashboard) or `11378`. Select your newly created Prometheus data source and click Import.

### ⚙️ Prometheus (Raw UI)
- **URL:** [http://localhost:9090](http://localhost:9090)
- **Usage Guide:** Navigate to the top menu **Status > Targets**. Here you will see a list of your backend services. If the State column shows green `UP`, it has successfully connected and scraped data. If it shows `DOWN`, revisit the configuration in **Step 2**.

### 🕵️ Zipkin (API Tracing - Optional)
- **URL:** [http://localhost:9411](http://localhost:9411)
- **Note:** To push data here, you must first change `management.tracing.enabled=true` across your backend `application.properties` files.

---

> [!WARNING]  
> When deploying your code to a VPS (using `docker-compose.prod.yml`), NEVER run the Step 3 command on the same VPS unless you have sufficient RAM (8GB+). Running the heavy local monitoring stack alongside production databases can lead to system crashes due to Out-Of-Memory errors.
