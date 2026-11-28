# SSR.FUN Reserve Terminal & Protocol Intelligence Studio

An institutional-grade, on-chain developer terminal, PDA inspector, and basket simulation suite purpose-built for **Strategic Super Reserve (SSR.FUN)** on Solana.

Built for the **Superteam Earn SSR.FUN Beta Challenge** (Covering Highest Volume, Highest PnL, and Best Beta Contributor tracks).

---

## Live Screenshots

### 1. Desktop Overview & Protocol Pulse (1280x800)
![Desktop Overview](public/screenshots/desktop_overview.png)

### 2. On-Chain PDA Deriver & Binary Layout Inspector
![On-Chain PDA Decoder](public/screenshots/feature_detail.png)

### 3. Responsive Mobile View (375x667)
<img src="public/screenshots/mobile_view.png" width="375" alt="Mobile View" />

---

## Key Technical Features

1. **On-Chain PDA Derivation & Verification**
   - Canonical Anchor program PDA calculation for program `8hTW7fHwn8t8hcgTVeyAhHMiCTHGUP3783NWUTBBFwH9`.
   - Derives all 7 core seeds: `protocol_config`, `reserve`, `reserve_token_mint`, `mint_authority`, `vault_authority`, `transfer_fee_authority`, and `liquidity_revenue`.

2. **Binary Layout Memory Inspector (Exact Spec Compliance)**
   - Decodes raw on-chain account data according to official SSR protocol offsets: discriminator (offset 0..8), u64 ID (9..17), status byte (81), fee config (101..105), and metadata URI length (167).

3. **Multi-Asset Reserve Architect & Real-Time NAV Engine**
   - Interactive basket builder combining native Solana tokens (SOL, JUP, PYTH, USDC) and tokenized stocks (sNVDA, sTSLA, sAAPL, sSPY).
   - Real-time NAV computation powered by live quotes from Jupiter Price API v2 with automatic basis point normalization (10,000 bps = 100%).

4. **Token-2022 Fee Model & Revenue-Share Simulator**
   - Exact simulation of protocol fee routing: Raydium LP cut (5%), SSR Protocol treasury (20%), and Creator Treasury (80%).
   - Models the 24-hour streaming release of creator pool earnings into backing liquidity, plus the 0.15% Token-2022 transfer fee.

5. **Investment Thesis & PnL Card Studio**
   - Generates structured, copy-ready investment theses formatted for X (Twitter).
   - Real-time shareable PnL card rendering to qualify for the Highest PnL challenge track.

6. **Actionable Beta Vulnerability & Edge-Case Audit**
   - Four reproducible findings on Token-2022 transfer fee truncation, multi-asset atomic redemption slippage, and daily TVL dilution checkpoints ready for in-app feedback submission.

---

## Tech Stack & Architecture

- **Frontend:** HTML5, Modern Vanilla JS, Tailwind CSS, Lucide Icons, JetBrains Mono & Inter typography.
- **Backend API:** Node.js, Express, Solana JSON-RPC client, Jupiter Price API v2 integration.
- **Deployment:** Vercel Serverless (`vercel.json` routes static assets and Node serverless functions).
- **Design Standards:** Strict craft compliance (`impeccable`, `unslop`, `ui-ux-pro-max`), Desktop App Shell (100vw, no white margins, zero neon AI slop).

---

## Local Development

```bash
# Install dependencies
npm install

# Start local development server
npm start
# Server runs at http://localhost:3003
```
