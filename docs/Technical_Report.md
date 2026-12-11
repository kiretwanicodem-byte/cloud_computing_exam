# Technical Report: Design and Automated Cloud Deployment of the Lakeside Knowledge & Outreach Network

**University:** Universal Technology and Management University (UTAMU)  
**School:** Technology, Computing and Engineering  
**Programme:** BSc. Computer Science  
**Course Code & Title:** CNW 2203 — Cloud Computing Project Examination  
**Student Name:** Kiretwa Nicodem  
**Registration Number:** SEP25/BCS/6189U  
**Submission Date:** December 2026  
**GitHub Repository URL:** `https://github.com/kiretwanicodem-byte/cloud_computing_exam`  
**Deployed Application URL:** `http://lakeside-net-prod-1c5a83a5.s3-website.eu-north-1.amazonaws.com`  
**Backend API URL:** `https://xlxizlkuf4.execute-api.eu-north-1.amazonaws.com`  

---

## Executive Summary

This report documents the design, implementation, Infrastructure as Code (IaC) provisioning, automated testing, and CI/CD automation of the **Lakeside Knowledge & Outreach Network**. The platform enables regional learning centres to publish bulletins, distribute curriculum toolkits, and process member helpdesk requests using a multi-page frontend hosted on **Amazon S3**, a serverless **AWS Lambda + Amazon API Gateway + Amazon DynamoDB** backend, **Terraform** infrastructure definitions, and **GitHub Actions** with keyless **OpenID Connect (OIDC)** authentication.

---

## 1. Project Requirements & Cloud Architecture (Item One)

### 1.1 Five Core Requirements
1. **Multi-Page Portal & Resource Publishing (Functional):** Provide dedicated pages for overview (`index.html`), searchable bulletins (`bulletins.html`), toolkit catalog (`catalog.html`), network governance (`network.html`), and member helpdesk (`helpdesk.html`).
2. **Serverless Database Persistence (Functional):** Store network bulletins and helpdesk requests in Amazon DynamoDB (`lakeside-net-prod-bulletins` and `lakeside-net-prod-requests`).
3. **Release Traceability (Functional):** Expose `version` (`1.0.0`) and `build` (`2026.12.11-LN01`) in both the UI and `/manifest.json`.
4. **Declarative Infrastructure as Code (Non-Functional):** Provision all S3, DynamoDB, Lambda, API Gateway, and IAM OIDC resources using Terraform.
5. **Keyless OIDC CI/CD Security (Non-Functional):** Authenticate GitHub Actions to AWS via `sts:AssumeRoleWithWebIdentity` scoped to `kiretwanicodem-byte/cloud_computing_exam` on `refs/heads/main`.

### 1.2 Service & Tool Justification
- **Amazon S3 Static Website Hosting:** 11 nines durability, zero server management, and minimal Free Tier cost.
- **AWS Lambda + API Gateway HTTP API + DynamoDB (`PAY_PER_REQUEST`):** Serverless pay-per-use backend with zero idle cost.
- **Terraform & GitHub Actions OIDC:** Enforces formatting, validation, and automated testing before deploying with temporary STS credentials.

---

## 2. Multi-Page Web Application & Serverless Backend (Item Two)
- **Frontend (`app/`):** Built with HTML5, CSS3 (`layout.css`), and modular JavaScript (`network.js`, `config.js`) in an indigo/amber visual theme.
- **Backend (`backend/service.js`):** Node.js 22.x AWS Lambda handler (`lakeside-net-prod-service`) behind API Gateway (`https://xlxizlkuf4.execute-api.eu-north-1.amazonaws.com`) exposing `/v1/ping`, `/v1/bulletins`, and `/v1/requests`.

---

## 3. Infrastructure as Code Using Terraform (Item Three)
- `main.tf`: Configures Terraform `>= 1.6.0`, AWS provider `~> 5.0`, and `default_tags` (`Student = "Kiretwa Nicodem"`, `RegNo = "SEP25-BCS-6189U"`).
- `s3_hosting.tf`: Provisions `lakeside-net-prod-1c5a83a5`, versioning, public access block, static website configuration (`index.html`/`notfound.html`), and public read bucket policy.
- `serverless_api.tf`: Provisions DynamoDB tables, Lambda execution role, Lambda function, and API Gateway HTTP API.
- `github_oidc.tf`: Provisions `lakeside-net-prod-cd-role` scoped to `repo:kiretwanicodem-byte/cloud_computing_exam:ref:refs/heads/main`.
- **State Security:** `.gitignore` excludes `*.tfstate`, `*.tfstate.*`, `.terraform/`, `*.tfvars`, and `service.zip`.

---

## 4. CI/CD Pipeline Using GitHub Actions & OIDC (Item Four)
- `.github/workflows/ci_checks.yml`: Runs `node --test tests/app.test.js tests/service.test.js`, `manifest.json` check, `terraform fmt -check`, and `terraform validate`.
- `.github/workflows/cd_deploy.yml`: Re-runs verification (`verify`), assumes `lakeside-net-prod-cd-role` via OIDC (`id-token: write`), syncs `app/` to S3, and verifies the live URL.

---

## 5. Testing & Verification (Item Five)
- **8/8 Automated Tests Passed:** `tests/app.test.js` (4 frontend/structure tests) and `tests/service.test.js` (4 Lambda/DynamoDB handler tests).
- **Controlled Failure Handling:** Any failing unit test or invalid Terraform syntax causes `ci_checks.yml` / `verify` to exit `1`, blocking deployment.

---

## 6. Security, Cost & Academic Integrity (Item Six)
- **Security & Cost:** Keyless OIDC authentication, least-privilege IAM policies, and serverless AWS Free Tier resources keeping monthly cost near **$0.00**.
- **Academic Integrity:** Submitted individually by **Kiretwa Nicodem (`SEP25/BCS/6189U`)** for CNW 2203. AI-assisted tools were used for scaffolding, test design, and report structuring; all code, infrastructure, and live deployments were verified by the student.
