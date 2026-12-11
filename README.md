# Lakeside Knowledge & Outreach Network — CNW 2203 Cloud Computing Project

**Student Name:** Kiretwa Nicodem  
**Registration Number:** SEP25/BCS/6189U  
**Course:** CNW 2203 — Cloud Computing Project Examination (UTAMU)  

---

## Live URLs
- **GitHub Repository:** https://github.com/kiretwanicodem-byte/cloud_computing_exam
- **Live Web Application (S3):** http://lakeside-net-prod-1c5a83a5.s3-website.eu-north-1.amazonaws.com
- **Live Backend API (API Gateway):** https://xlxizlkuf4.execute-api.eu-north-1.amazonaws.com

---

## Overview

**Lakeside Knowledge & Outreach Network** is a multi-page, serverless cloud portal built for community learning centres to publish bulletins, share curriculum toolkits, and handle member helpdesk requests.

- **Frontend (`app/`):** Multi-page static application (`index.html`, `bulletins.html`, `catalog.html`, `network.html`, `helpdesk.html`, `notfound.html`) hosted on **Amazon S3**.
- **Backend (`backend/service.js`):** Node.js 22.x **AWS Lambda** API exposed via **Amazon API Gateway HTTP API** (`/v1/ping`, `/v1/bulletins`, `/v1/requests`).
- **Database:** **Amazon DynamoDB** (`lakeside-net-prod-bulletins` and `lakeside-net-prod-requests`, `PAY_PER_REQUEST`).
- **IaC (`terraform/`):** `main.tf`, `variables.tf`, `s3_hosting.tf`, `serverless_api.tf`, `github_oidc.tf`, `outputs.tf`.
- **CI/CD (`.github/workflows/`):** `ci_checks.yml` (automated tests + Terraform validation) and `cd_deploy.yml` (OIDC-authenticated S3 deployment).

---

## Local Tests

```bash
node --test tests/app.test.js tests/service.test.js
```

---

## Academic Integrity

Submitted individually by **Kiretwa Nicodem (`SEP25/BCS/6189U`)**. AI-assisted tools were used for scaffolding, test generation, and documentation drafting, with all code and deployments reviewed and verified by the student.
