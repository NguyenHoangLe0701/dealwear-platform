# Automated Alerting System Guide (Prometheus Alertmanager)

This document details the architecture and configuration of the DealWear Alerting System in a Production environment. It is designed to automatically detect system anomalies (e.g., service downtime, memory leaks) and dispatch real-time notifications to the Development Team via Telegram.

---

## 1. Architecture Flow

The alerting system is built using industry-standard DevOps/SRE practices, ensuring complete decoupling from the core Java backend logic. The data flow is as follows:

```mermaid
graph LR
    A[Microservices] -->|Expose Metrics| B(Prometheus)
    B -->|Evaluate Rules| C{Anomaly?}
    C -->|Firing| D[Alertmanager]
    D -->|Group & Debounce| E((Telegram Bot))
    E -->|Dispatch| F(Dev Team Group)
```

1. **Microservices (Gateway, Auth, Product, etc.):** Continuously expose vital health metrics (RAM, CPU, HTTP status) via the `/actuator/prometheus` endpoint.
2. **Prometheus:** Scrapes these metrics every 15 seconds and evaluates them against the predefined **Alert Rules** (`alerts.yml`).
3. **Alertmanager:** When Prometheus triggers an alert (e.g., RAM > 85%), Alertmanager intercepts the signal. It groups related alerts and dispatches a formatted HTML message to the designated Telegram group, preventing alert fatigue.

---

## 2. Configured Alert Rules

The system is currently equipped with three critical defense mechanisms (defined in `alerts.yml`):

### 🚨 Critical Alerts

- **InstanceDown:** Triggers immediately if Prometheus fails to scrape a service for more than **1 minute**. This ensures the team is notified of service crashes before customers experience downtime.

### ⚠️ Warning Alerts

- **HighMemoryUsage:** Triggers if a service's JVM Heap Memory usage exceeds **85%** continuously for **2 minutes**. This acts as an early warning for potential `OutOfMemoryError` crashes, allowing time to scale up VPS resources or restart the service.
- **HighCPUUsage:** Triggers if a service's CPU usage exceeds **80%** continuously for **2 minutes** (often indicative of a bottleneck or DDoS attack).

> [!TIP]
> You can easily extend `alerts.yml` to include custom business-logic alerts, such as spikes in HTTP 500 errors or failed database connections.

---

## 3. Anti-Spam Mechanisms (Alert Fatigue Prevention)

The most significant advantage of using **Alertmanager** over hardcoded Java alerts is its robust anti-spam capabilities, configured in `alertmanager.yml`:

- **Grouping (`group_by`):** If a database failure causes 5 microservices to crash simultaneously, Alertmanager waits for `30 seconds` (`group_wait`) to bundle all 5 errors into a **single Telegram message**, preventing notification floods.
- **Cooldown (`repeat_interval`):** If an alert remains unresolved, the system will remain silent and only send a reminder every **1 hour**, allowing the team to focus on resolving the issue without being spammed.

---

## 4. Production Setup Guide

To activate the Telegram Bot for your Production environment (using Docker Compose), follow these steps:

1. Open the configuration file: `infrastructure/prometheus/alertmanager.yml`.
2. Locate the `telegram_configs` section and inject your actual Bot Token and Chat ID:

   ```yaml
   receivers:
     - name: 'telegram_bot'
       telegram_configs:
         - bot_token: 'YOUR_BOTFATHER_TOKEN'
           chat_id: 'YOUR_CHAT_ID'
   ```

> [!WARNING]
> Telegram Group Chat IDs typically start with a minus sign `-` (e.g., `-100123456789`). You can use a bot like `@RawDataBot` to extract your group's Chat ID.

---

## 5. Local Testing

To verify the alerting pipeline locally:
1. Ensure your `bot_token` and `chat_id` are correctly configured.
2. Start the production stack: `docker-compose -f docker-compose.prod.yml up -d`
3. Intentionally kill a service: `docker stop product-service`
4. Wait for approximately 60-90 seconds. You should receive a critical "Ting" notification in your Telegram group!
