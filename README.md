# SamadhanAI — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention

An AI-powered root-cause intelligence layer modeled on MP CM Helpline 181 workflows to prevent repeat citizen complaints through systemic clustering, client-side PII redaction, and Human-in-the-Loop (HITL) officer governance.

## Key Capabilities
- **Root-Cause Clustering & Officer Loop:** Separates surface symptoms from systemic root causes with preventive SOP recommendations and officer approval/refinement controls.
- **Geospatial Repeat Hotspots:** Identifies high-recurrence districts and wards for targeted infrastructure fixes.
- **Live Bilingual AI Analyzer (Hindi / Hinglish / English):** Performs client-side PII masking (phone numbers, Aadhaar IDs, names) prior to cluster matching and SOP generation.
- **Auditability & Guardrails:** Advisory-only AI support with zero automated punitive action.

## Run Locally & Test
```bash
npm install
npm run dev     # Start local dev server
npm test        # Run automated Vitest + React Testing Library suite
npm run build   # Build production bundle