# 🤖 Automated Data Scraping System (n8n Automation)

At DealWear, we leverage **n8n** — a powerful Workflow Automation platform — to automate the collection, processing, and enrichment of product data and fashion trends from **Instagram**.

<img src="./assets/ShopDoi.png" alt="Instagram Partner Shop" width="100%" style="border-radius: 8px; margin: 10px 0;" />

## 🔄 Workflow Architecture

The n8n automation engine is configured with workflows that execute periodically via scheduled Cron Jobs or trigger on-demand through Webhooks:

1. **Data Ingestion & Scraping:** 
   - Automatically invokes APIs or webhook triggers to scrape posts and media assets from fashion Influencers and partner Brands on Instagram.
   - Extracts key metadata: Product images, fashion trends, engagement metrics (likes/comments), and associated hashtags.

<img src="./assets/thuthapcao.png" alt="Instagram Data Scraping Table" width="100%" style="border-radius: 8px; margin: 10px 0;" />

2. **Data Pre-processing & Cleaning:**
   - Filters out out-of-stock items or non-compliant product records.
   - Normalizes price currency formats and maps items to standardized system categories.

3. **System Ingestion & Synchronization:**
   - Pushes cleaned data into the core microservices architecture via REST APIs provided by `product-service` and `affiliate-service`.
   - Automatically updates real-time inventory statuses and latest promotional pricing.

## 📸 N8N Workflow Diagram

![n8n Workflow](./assets/n8n.png)

---
*This document outlines the automated Data Ingestion architecture of the DealWear Platform.*
