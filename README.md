# Exclusive Express — Daily Safety Acknowledgment

Mobile-first web form matching the company PDF **Daily Employee Safety, Injury and Lunch Break Acknowledgment**. Employees fill it out at end of shift; submissions are emailed to operations via [Resend](https://resend.com).

## Features

- Date (defaults to today, America/Los_Angeles) and Time Signed (Pacific)
- Employee name (required), optional phone, supervisor (default **Juan Leon**)
- Hub: Cerritos | Union City | Other
- Optional truck # / route
- All four PDF acknowledgment checkboxes (required)
- Lunch/meal break: took the required break, or short shift of 5 hours or less (no meal break required) + initials
- Canvas signature pad (required; PNG attached to email)
- Optional injury/concern report → email subject `[INJURY REPORT]` vs `[Daily Safety Ack]`
- Company footer: Exclusive Express Inc., Cerritos address, phone, email

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- A [Resend](https://resend.com) account and API key

## Local development

```bash
cd exclusive-express-daily-safety
cp .env.example .env.local
# Edit .env.local and set RESEND_API_KEY (and optionally EMAIL_TO / EMAIL_FROM)

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RESEND_API_KEY` | **Yes** | — | Resend API key |
| `EMAIL_TO` | No | `exexpod@gmail.com` | Inbox that receives submissions |
| `EMAIL_FROM` | No | `Exclusive Express Safety <onboarding@resend.dev>` | From address (must be allowed by Resend) |

**Resend notes**

1. Create an API key at [resend.com/api-keys](https://resend.com/api-keys).
2. For production, verify your domain and set `EMAIL_FROM` to an address on that domain (e.g. `safety@yourdomain.com`).
3. Until a domain is verified, Resend’s `onboarding@resend.dev` sender only delivers to the email used for your Resend account.

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this repo to GitHub (`https://github.com/exexceo/exclusive-express-daily-safety.git`).
2. Import the project in [Vercel](https://vercel.com/new).
3. Add environment variables in the Vercel project settings:
   - `RESEND_API_KEY`
   - `EMAIL_TO` = `exexpod@gmail.com` (optional if you rely on the default)
   - `EMAIL_FROM` = your verified sender
4. Deploy. Framework preset: **Next.js**.

Or with Vercel CLI:

```bash
npx vercel
npx vercel env add RESEND_API_KEY
npx vercel --prod
```

## Email subject lines

- Normal acknowledgment: `[Daily Safety Ack] {Name} — {Date} ({Hub})`
- Short-shift lunch option (worked 5 hours or less): same `[Daily Safety Ack]` subject unless an injury/concern is also reported
- With injury/concern toggle: `[INJURY REPORT] {Name} — {Date} ({Hub})`

The signature is included as a PNG attachment (and embedded in the HTML via Content-ID when supported by the mail client).

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4
- Resend for transactional email

## License

Private — Exclusive Express Inc.
