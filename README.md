# Pause Shield

**Pause. Don't pay or share anything yet.**

## The Problem

"Digital arrest" scams target elderly and non-technical people by creating sudden panic and isolation. Scammers impersonate police, CBI, customs, RBI, or court officials on phone or video calls, claim the victim's Aadhaar or parcel is linked to a crime, threaten immediate arrest, demand total secrecy, tell the victim not to hang up, and pressure them to transfer money or share OTPs and bank details before anyone can intervene.

## The Solution

**Pause Shield** is an elderly-friendly, calm navy-and-amber shield web app in plain English with large text, big buttons, and **Call 1930** always visible in the top bar:

1. **Simple 3-Button Home Screen**:
   - **Someone is calling me**: Opens a focused **one-question-at-a-time** call check with huge `YES` / `NO` buttons, **Back** and **Home** navigation, quick **What do I say?** safe hang-up line, **30-second Pause and Breathe** timer, **Read aloud** button, **One-tap sample scam demo**, Gemini + rule-based assessment, colour-coded risk meter with text labels, and **Tell My Family** ready message. It **never** says a call is safe.
   - **I already paid or shared details**: Opens the emergency recovery screen with a direct **Call 1930** button, **Read Steps Aloud**, interactive 4-step checklist (call `1930`, contact bank, save evidence, report at `cybercrime.gov.in`), and shortcuts to **Evidence for Police** and **Tell My Family**.
   - **More help**: Opens a clean menu with **Back** and **Home** buttons for:
     - **Evidence for Police** (10-digit Indian caller number first, optional international number, date/time, what was said, UPI/bank/link, copy & **download `.txt` complaint summary**, spoofed number warning, Sanchar Saathi Chakshu link, screenshot/call-log reminders)
     - **5-Question "Spot the Scam" Quiz** (one question at a time with instant feedback)
     - **Real Police vs Scammer** comparison
     - **Safety Rules & Pause Tools**
2. **Zero Data Storage & Zero Tracking**: No databases, no analytics, no cookies, no `localStorage`, and no server-side logging of personal inputs. All API keys remain strictly server-side.

## Project Structure

- `server.ts` — Express server serving the React app and the stateless `/api/assess` endpoint using `@google/genai` (`gemini-4-hydrogen`) with automatic rule-based fallback.
- `src/shared/scamRules.ts` — Input validation, deterministic rule-based scam assessment, safety invariant guard, quiz/comparison/checklist data, speech formatting, and Police Evidence summary builder.
- `src/components/` — Accessible, high-contrast React components (`CheckCallSection`, `PaidEmergencyScreen`, `MoreHelpScreen`, `SpotTheScamQuiz`, `EvidenceSection`, `PauseQuickTools`, `FamilyAlertDialog`, `ReadAloudButton`, `ScreenNav`).
- `tests/scamRules.test.ts` — Automated unit tests for validation, rule engine, safety guarantees, quiz, speech helper, and complaint summary generation.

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
