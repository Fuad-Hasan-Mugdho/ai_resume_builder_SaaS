# ResumeAI Pro

A production-ready CV builder for the Bangladesh job market. Users build
resumes in English or বাংলা with a live preview, polish them with the built-in
writing assistant, check them against job ads with the ATS checker, generate
cover letters, and pay **৳20 per CV** (bKash / Nagad, verified by an admin) to
download a watermark-free, print-quality A4 PDF with **7 days** of unlimited
re-downloads.

The "AI" features (summary writer, bullet enhancer, grammar fixer, skill
suggestions, ATS analysis, cover letters, career coach) run on an in-house
rule-based engine in `backend/src/ai/engine`. There are **no paid LLM API
calls**, so running costs stay flat no matter how many users you have.

## Features

| Area | What's included |
| --- | --- |
| Builder | 6 templates, 10 accent colours, 6 fonts, spacing/size controls, photo upload, section reordering, hide sections, undo/redo, auto-save, page-break guides, mobile edit/preview toggle |
| Writing assistant | Summary variants, per-bullet rewrites, "improve all", grammar & style fixes, role-based skill suggestions, Bangla output |
| ATS checker | Score, keyword match vs. job ad, 15+ checks with fixes |
| Cover letters | 4 tones, EN/BN, saved & editable |
| Payments | bKash/Nagad manual flow, duplicate TrxID protection, admin review with rejection notes, e-mail notifications, 7-day access window |
| PDF | Server-side Chromium rendering, selectable text, Bangla fonts; preview carries a watermark until paid |
| Accounts | Cookie sessions (httpOnly), e-mail verification, password reset, optional Google sign-in, "log out everywhere", account deletion |
| Admin | Analytics (signups, revenue, usage), payment queue, user management, password-reset links, templates & content |
| Marketing | Landing, templates, examples, pricing, ATS guide, blog, privacy, terms, sitemap, robots |

## Tech stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, lucide icons
- **Backend:** NestJS 11, Prisma 5, PostgreSQL 16, Puppeteer-core + Chromium
- **Runtime:** Docker Compose

The browser only talks to the Next.js server; `/api/*` is proxied to the
backend, so the session cookie is first-party and no CORS setup is needed in
production.

## Quick start (Docker)

Requirements: Docker with Compose, Make, OpenSSL.

```bash
make setup
```

Edit `.env` and set `POSTGRES_PASSWORD` and `ADMIN_PASSWORD` (12+ characters).

```bash
make up
```

Open http://localhost:3001 and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`
to reach the admin console at `/admin`.

Other commands:

```bash
make logs     # follow logs
make smoke    # end-to-end API test (register → pay → approve → PDF)
make db-ui    # CloudBeaver database UI on http://localhost:8978
make down     # stop (data is kept in Docker volumes)
```

Database migrations run automatically when the backend starts. Databases
created by the old `prisma db push` setup are baselined automatically.

## Configuration

All settings live in the root `.env` (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public URL of the site. Use `https://…` in production — cookies become `Secure` automatically |
| `JWT_SECRET` | Session signing secret (32+ random chars) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account, created only if it doesn't exist |
| `BKASH_NUMBER`, `NAGAD_NUMBER` | Personal numbers shown at checkout (fall back to `PAYMENT_NUMBER`) |
| `PAYMENT_NUMBER`, `CV_PRICE_BDT`, `CV_ACCESS_DAYS` | Default payment number, price and access period |
| `ADMIN_NOTIFY_EMAIL` | Gets an e-mail for each new payment |
| `SMTP_*`, `MAIL_FROM` | Outgoing e-mail. Without `SMTP_HOST`, e-mails are printed to the backend log |
| `GOOGLE_CLIENT_ID/SECRET` | Enables "Continue with Google". Redirect URI: `${APP_URL}/api/auth/google/callback` |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics |

## Local development (without Docker)

```bash
docker compose up -d postgres
```

```bash
cd backend && cp .env.example .env && npm install && npx prisma migrate deploy && npm run start:dev
```

```bash
cd frontend && cp .env.example .env.local && npm install && npm run dev -- -p 3001
```

PDF downloads need Chromium or Google Chrome installed locally (or set
`CHROMIUM_PATH`). Backend unit tests: `cd backend && npm test`.

## Payment workflow

1. The user finishes a CV and clicks **Download PDF**.
2. Checkout shows the bKash/Nagad number and amount; the user sends money and
   submits the sender number and Transaction ID.
3. The payment is verified:
   - **Automatically** when SMS verification is set up (below): the bKash/Nagad
     "money received" SMS is matched to the submitted TrxID and amount, and the
     CV unlocks within seconds.
   - **By hand** otherwise, or when nothing matches (e.g. a mistyped TrxID): the
     admin checks the TrxID and approves or rejects it (with a reason) at
     `/admin` → Payments. The user is notified in-app and by e-mail either way.
4. Once approved, the user can download that CV — including later edits — for
   `CV_ACCESS_DAYS` days.

### Automatic verification by SMS

1. Set `SMS_WEBHOOK_SECRET` in `.env` to a long random value
   (`openssl rand -hex 24`) and restart.
2. On the Android phone that holds the bKash/Nagad SIM, install an SMS
   forwarder app that can POST to a webhook and keep the phone charged and online.
3. Forward SMS from the senders `bKash` and `NAGAD` to
   `https://YOUR_DOMAIN/api/payments/sms-webhook?key=YOUR_SECRET`
   (or send the secret in an `x-webhook-secret` header). The body may be JSON
   with `from` and `text`/`message`, or form fields with the same names.
   The sender must be included: SMS from anyone except `SMS_ALLOWED_SENDERS`
   are ignored, so a fake SMS from a normal number cannot unlock a CV.
4. Test it by sending yourself ৳20 and submitting the TrxID at checkout. Every
   SMS received is listed at `/admin` → Payments → *Incoming payment SMS*.

A payment is approved only when the TrxID, the provider (bKash/Nagad) and the
sender number all match and the SMS amount is at least the CV price. Anything
else (৳1 sent, a different number, a mistyped TrxID) stays pending for the admin.
The payer's Ref text is ignored.

### Alerts for payments that are waiting

If a payment is still pending after `PENDING_ALERT_MINUTES` (default 10) — for
example the SMS phone is off, or the customer typed a wrong TrxID or number —
the admins are alerted once per payment:

- a notification in the admin bell (always),
- an e-mail to `ADMIN_NOTIFY_EMAIL` (when SMTP is set up),
- a Telegram message (optional, free, arrives instantly on your phone):
  1. In Telegram, talk to **@BotFather**, send `/newbot` and copy the token
     into `TELEGRAM_BOT_TOKEN`.
  2. Send any message to your new bot, then open
     `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy
     `message.chat.id` into `TELEGRAM_CHAT_ID`.
  3. Restart the stack.

## Deploying

Put the stack behind a TLS-terminating reverse proxy (Caddy, Nginx, Traefik)
that forwards to the frontend container on port 3000, set `APP_URL` to your
`https://` domain, and run `make up`. Only the frontend needs to be public; the
backend and database ports are bound to `127.0.0.1`.
