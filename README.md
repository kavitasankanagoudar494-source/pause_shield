# Pause Shield

**Pause. Don't pay or share anything yet.**

## The Problem

"Digital arrest" scams target elderly and non-technical people by creating sudden panic and isolation. Scammers impersonate police, CBI, customs, RBI, or court officials on phone or video calls, claim the victim's Aadhaar or parcel is linked to a crime, threaten immediate arrest, demand total secrecy, tell the victim not to hang up, and pressure them to transfer money or share OTPs and bank details before anyone can intervene.

## The Solution

**Pause Shield** is a calm, mobile-friendly, high-contrast web application built to interrupt the scam at the **hook stage** — before money or personal information is lost:

1. **Immediate Calming Anchor**: Leads with *"Pause. Don't pay or share anything yet."* and plain-English facts (*there is no "digital arrest" in Indian law*).
2. **5 Large Yes/No Questions + Optional Message Box**: Accessible, large-button checklist designed for people who are scared and rushed, plus an optional box to paste or type what the caller said.
3. **AI + Rule-Based Safety Check**: Uses Gemini on the server (`POST /api/assess`) to explain the risk level, warning signs, and 3 short next actions. If AI is unavailable or fails, it automatically falls back to a deterministic rule-based evaluation. It **never** tells a user that a call is definitely safe.
4. **Urgent Action Buttons**:
   - **Call 1930** (India's National Cyber Crime Helpline)
   - **Alert a Family Member** with an editable ready-to-send message (Copy, WhatsApp, SMS, or native Share)
   - **Report at cybercrime.gov.in**
5. **Evidence for Police**: Collects **Caller's mobile number** (first field), date and time, what was said, and any UPI ID / bank account / link into a clear, copyable English complaint summary. Reminds users that the caller's number may be fake/spoofed, not to call it back, to report it on the government's **Sanchar Saathi (Chakshu)** portal, and to keep screenshots and call logs.
6. **Zero Data Storage & Zero Tracking**: No databases, no analytics, no cookies, no `localStorage`, and no server-side logging of personal inputs. All API keys remain strictly server-side.

## Project Structure

- `server.ts` — Express server serving the React app and the stateless `/api/assess` endpoint using `@google/genai` (`gemini-4-hydrogen`) with automatic rule-based fallback.
- `src/shared/scamRules.ts` — Input validation, deterministic rule-based scam assessment, safety invariant guard, and Police Evidence summary builder.
- `src/components/` — Accessible, high-contrast React components (`CheckCallSection`, `EvidenceSection`, `EmergencyActions`, `FamilyAlertDialog`).
- `tests/scamRules.test.ts` — Automated unit tests for validation, rule engine, safety guarantees, and complaint summary generation.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set `GEMINI_API_KEY` in your environment (see `.env.example`).
3. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
4. Build for production and start:
   ```bash
   npm run build
   npm start
   ```

## Running Tests & Type Checks

```bash
npm test
npm run lint
```
