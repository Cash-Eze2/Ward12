# Ward12 · Health-System Planner & Symptom Router

> **Disclaimer:** Prototype built on a synthetic dataset for demonstration purposes. Not medical advice. Figures are not real-world evidence.

Ward12 is a dual-surface healthcare platform built during a 24-hour hackathon to tackle health-system strain and optimize primary care delivery. It pairs an evidence-modeled **Health-System Planner Dashboard** with an AI-augmented, safety-first **Patient Care Routing Tool**.

---

## 🚀 Key Features

### 1. Patient Symptom Router (`/find-care`)
Helps patients decide where to seek care (Self-Care, Pharmacy, Clinic, or Emergency Department) to avoid unnecessary hospital visits.
- **Natural Language Triage:** Accepts open text descriptions (max 300 characters) and extracts potential conditions using a zero-retention AI model.
- **Deterministic Safety Core:** Built around a verified, safety-critical decision tree (`routingEngine.js`) that immediately escalates red flags and chest pain to Emergency Care.
- **Fail-Safe Fallbacks:** Includes an automatic 8-second timeout that falls back to keyword matching if the AI service is unreachable.
- **Zero-Storage Privacy:** User inputs and questionnaire answers remain strictly in React memory—no cookies, localStorage, tracking, or databases.
- **Local Directory Integration:** Connects patients to mock nearby pharmacies and urgent care centers based on triage recommendations.

### 2. Health-System Planner Dashboard (`/planner` & `/country/:iso3`)
Enables healthcare policymakers and planners to identify where pharmacy-first pathways create the greatest capacity relief.
- **Strain vs. Workforce Matrix:** Scatter plot mapping countries across workforce density and pandemic recovery strain.
- **Need-Score Rankings:** Evaluates priority countries based on doctor-delivered consultation deficits and workforce gaps.
- **Interactive Impact Estimator:** Real-time scenario model calculating:
  - Doctor hours freed per year.
  - Effective doctor capacity gained (% of workforce).
  - Equivalent doctors added per 1,000 population.
- **Transparent Methodology (`/method`):** Full breakdown of mathematical models, recovery indicators, and preset scenarios.

### 3. Concept Preview (`/concept`)
- Interactive mockup illustrating a redistributive supply chain for affordable, near-expiry pharmaceuticals.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | [TanStack Start v1](https://tanstack.com/start) + React 19 |
| **Routing** | TanStack Router (File-based routing with SSR / edge capabilities) |
| **Styling** | Tailwind CSS v4 + Semantic Design Tokens |
| **AI Integration** | Lovable AI Gateway (Zero-retention text classification) |
| **Safety Engine** | Deterministic rule-based triage (`src/lib/routingEngine.js`) |
| **Testing** | Vitest / Bun test |

---

## 📂 Project Structure

```text
├── src/
│   ├── routes/
│   │   ├── index.tsx          # Dual-surface landing page
│   │   ├── find-care.tsx      # Patient symptom routing tool
│   │   ├── check.tsx          # Permanent 301 redirect to /find-care
│   │   ├── planner.tsx        # Country prioritization scatter & table
│   │   ├── country.$iso3.tsx  # Detailed country profile & impact estimator
│   │   ├── method.tsx         # Mathematical formulas & methodology
│   │   └── concept.tsx        # Near-expiry stock distribution concept
│   ├── lib/
│   │   ├── routingEngine.js   # Safety-critical deterministic triage logic
│   │   ├── sampleDirectory.js # Sample pharmacies & primary clinics
│   │   ├── care-flow.ts       # AI output validation & question manager
│   │   ├── care-ai.server.ts  # Zero-retention AI Gateway integration
│   │   ├── estimator.ts       # Impact scenario formulas
│   │   └── dataset.ts         # Synthetic health dataset reader
│   └── test/                  # Unit and scenario regression tests
```

## 🚦 Getting Started

## Prerequisites
- **Node.js 20+ or Bun**
- **npm, pnpm, or bun**

## Local Setup
- **Clone the repository:**
- **git clone https://github.com/<your-team>/<repo-name>.git**
- **cd <repo-name>**

## Install dependencies:
- **npm install**
---
or
- **bun install**

## Start the development server:
- **npm run dev**
---
or
- **bun dev**
---
Open http://localhost:8080 in your browser.
- **Run tests:**
- **npm test**
---
or
- **bun test**

## Build for production:
- **npm run build**
## 🔒 Safety & Privacy Principles

- **Deterministic Guardrails:** The AI layer never provides open-ended medical advice; it strictly maps patient text to pre-defined condition categories.
- **Hard Escalation:** Any mention of red-flag symptoms (severe chest pain, shortness of breath, sudden weakness) short-circuits the flow directly to Emergency Care.
- **Zero Data Retention:** No health data is stored, cached, or persisted on disks, databases, or cookies.

## 👥 Hackathon Team & Acknowledgments
