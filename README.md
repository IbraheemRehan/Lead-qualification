# 🎯 AI Lead Qualification & Automated Stage Routing

A streamlined, production-grade **AI Lead Qualification Engine** built with **Node.js, React 18, and n8n**.

> **Core Functionality:** Reads a new lead's incoming inquiry message, runs an AI evaluation step to judge how serious the prospect sounds (0–100 Seriousness Score across BANT dimensions), and automatically routes them to the appropriate pipeline stage.

---

## 🏛️ n8n Production AI Workflow

![n8n AI Lead Qualification Production Workflow](./diagrams/n8n_lead_qualification_workflow.png)

### 🔄 End-to-End Pipeline Architecture
![AI Lead Qualification Architecture Diagram](./diagrams/lead_qualification_flow_white.svg)

```text
[ Inbound Lead Message (Web Form / Email / Webhook) ]
                       │
                       ▼
[ 1. n8n AI Model Scorer (Gemini / Groq / Claude / Local) ]
     ├── Budget (0-25 pts): Procurement & budget approval
     ├── Authority (0-25 pts): Executive / VP / Decision-maker title
     ├── Need (0-25 pts): Urgency, problem scale, and team seats
     └── Timeline (0-25 pts): Q3 / immediate timeframe vs browsing
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
     [ Score ≥ 80 (SQL) ]      [ Score < 80 ]
          │                         │
          ├─────────────────────────┤
          ▼                         ▼
     [ 2. HubSpot Deal Stage ]  [ 2. HubSpot MQL / Nurture ]
     (Stage: qualifiedtobuy)    (Stage: decisionmakerboughtin)
          │
          ▼
     [ 3. Slack VIP Alert ]
     (Channel: #sales-qualified-leads)
          │
          ▼
     [ 4. AI Lead Qualification Console & Kanban Board ]
     (React 18 + Vite on Port 5176 / Node.js API on Port 5060)
```

---

## 🌟 Key Features

1. **Zero Dummy Data Policy**:
   - The web app contains **no mock or seeded records**. It strictly records and renders real inquiries evaluated by the AI step.

2. **Automated Stage Routing**:
   - **`SALES_QUALIFIED_SQL` (Score $\ge 80$):** High purchase intent with budget & authority signals. Fast-tracks a 20-minute Senior AE discovery call.
   - **`MARKETING_QUALIFIED_MQL` (Score $55 - 79$):** Active product evaluation. Assigned to SDR for technical product walkthrough.
   - **`NURTURE_QUEUE` (Score $35 - 54$):** General exploratory interest. Enrolled in automated educational email sequences.
   - **`DISQUALIFIED` (Score $< 35$):** Spam, vendor solicitations, or job applicants. Automatically archived.

3. **Live AI Sandbox Evaluator**:
   - Test any prospect message with 1-click presets or custom inquiries to inspect the real-time BANT score breakdown and reasoning.

4. **Orchestration in n8n**:
   - **HubSpot CRM Integration:** Automatically creates and updates deals with stage and revenue forecast.
   - **Slack Alerting:** Instantly alerts `#sales-qualified-leads` on high-intent SQLs for sub-15-minute outreach.

---

## 🚀 Quickstart & Running Locally

### 1. Start the Backend API (Port 5060)
```bash
cd backend
npm install
npm start
```
*Live at:* `http://localhost:5060`

### 2. Start the Frontend Dashboard (Port 5176)
```bash
cd frontend
npm install
npm run dev
```
*Live at:* `http://localhost:5176`

---

## 📋 API Endpoints

- `POST /api/leads/qualify` - Ingests and qualifies a lead message using AI, returning score and auto-assigned stage.
- `POST /api/leads/analyze-message` - Runs a live AI preview analysis on an inquiry message without persisting.
- `GET /api/leads` - Fetches all qualified leads.
- `PATCH /api/leads/:id/stage` - Manually updates or overrides a lead's stage.
- `POST /api/leads/clear` - Clears the in-memory dataset.
- `GET /api/stages` - Returns pipeline stages with active lead counts.
- `GET /api/analytics/dashboard` - Returns pipeline metrics, SQL win rates, and average seriousness scores.
- `POST /api/leads/dispatch-to-n8n` - Dispatches test lead payload directly to the n8n Cloud webhook.
