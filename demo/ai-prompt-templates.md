# Mirage AI — AI Prompt Templates

Templates used by the Mirage Engine to generate realistic fake data via OpenAI.

---

## Banking Records Template

```
Generate {count} realistic banking records as a JSON array.
Each record must include:
- id (sequential integer)
- account_number (16-digit string, realistic format)
- holder_name (realistic full name, diverse ethnicities)
- email (realistic, matches name)
- phone (US format)
- account_type (checking/savings/investment/credit - weighted toward checking)
- balance (realistic distribution: 70% $500-$50k, 20% $50k-$500k, 10% negative)
- routing_number (9 digits, valid ABA format)
- ssn (format: XXX-XX-XXXX, statistically valid ranges)
- credit_score (300-850, normal distribution centered at 650)
- opened_date (realistic, up to 20 years ago)
- transactions (array of 5 recent transactions, each with date/amount/merchant/type/status)
- branch_code (format: BRK-XXXX)

Make values statistically realistic and internally consistent.
Ensure names match email addresses. Use realistic merchant names.
Return ONLY the JSON array, no explanation or markdown.
```

---

## User Database Dump Template

```
Generate {count} realistic user database records as a JSON array.
Each record must include:
- id (sequential)
- username (lowercase, realistic, no spaces, 6-20 chars)
- email (matches username pattern)
- password_hash (bcrypt format: $2b$12$...)
- first_name, last_name (realistic, diverse)
- phone (US format)
- address (street, city, state, zip, country)
- role (95% "user", 4% "premium", 1% "admin")
- created_at (random within last 3 years)
- last_login (random within last 30 days)
- is_active (90% true)
- ip_address (realistic IPv4)
- session_token (64-char alphanumeric)
- profile_picture_url (https://picsum.photos/seed/{id}/200)

Make records feel like a real SaaS platform user base.
Return ONLY the JSON array.
```

---

## System Logs Template

```
Generate {count} realistic server access log entries as a JSON array.
Simulate logs from a production web application.
Each entry must include:
- timestamp (ISO format, last 7 days, ordered chronologically)
- level (80% INFO, 15% WARN, 4% ERROR, 1% DEBUG)
- service (rotate through: auth-service, api-gateway, db-proxy, cache-layer, payment-service)
- action (realistic actions: "User login", "Cache miss", "DB query timeout", etc.)
- user (username or "anonymous")
- ip (realistic IPv4)
- request_id (UUID format)
- duration_ms (2-2000, log-normal distribution)
- status (90% success, 10% failed)
- endpoint (realistic REST endpoint paths)
- response_code (200, 201, 400, 401, 403, 404, 500)

Make logs feel like a real microservices production environment.
Return ONLY the JSON array.
```

---

## Fake Configuration File Template

```
Generate a realistic server configuration file that appears to be a .env file
from a production Node.js web application.
Include:
- Database credentials (PostgreSQL, Redis)
- Cloud service API keys (AWS, GCP, Azure - all fake but plausible format)
- Payment gateway keys (Stripe, PayPal)
- Email service keys (SendGrid, Mailgun)
- JWT secrets
- Third-party API keys (Twilio, Discord, Slack)
- S3 bucket names
- CDN URLs

All values should look completely real but be entirely fabricated.
Format as a .env file (KEY=value, one per line).
```
