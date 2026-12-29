# ShopKart — Real OTP Setup (Email + Phone)

ShopKart login has three tabs: **Password | Email OTP | Phone OTP**.
Registration also verifies with an OTP. Checkout by **CARD/UPI** (when
Razorpay is not configured) also asks for a **payment OTP** — it uses the
exact same email/SMS setup described here, so once login OTP is real,
payment OTP is real too. See "Payment OTP" below and
`documentation/payment-setup.md`.

- **Demo mode (default, nothing configured):** the OTP is shown on the OTP
  screen in a labelled demo banner and printed in the auth-service console.
  This always works — use it for screenshots if you do not want to set up
  real delivery.
- **Real mode:** once you set the environment variables below **on your own
  laptop**, the OTP actually arrives in your email inbox / on your phone,
  and the demo banner disappears.

> **Security rule (read first):** App passwords, auth keys and tokens are
> secrets. Set them **only** as environment variables on your own laptop.
> **Never** paste them in chat, never put them in code, never commit them
> to Git/GitHub. If a secret is ever shared by mistake, delete/regenerate
> it immediately.

Environment variable names used by ShopKart (exact spelling):

| Variable | Used for |
|---|---|
| `MAIL_HOST` | Email OTP — SMTP server (`smtp.gmail.com`) |
| `MAIL_PORT` | Email OTP — SMTP port (`587`) |
| `MAIL_USERNAME` | Email OTP — your Gmail address |
| `MAIL_PASSWORD` | Email OTP — Gmail **App Password** (not your account password) |
| `MSG91_AUTH_KEY` | Phone OTP — MSG91 auth key |
| `MSG91_TEMPLATE_ID` | Phone OTP — MSG91 OTP template id |
| `MSG91_SENDER_ID` | Phone OTP — MSG91 sender id (6 characters) |
| `TWILIO_ACCOUNT_SID` | Phone OTP alternative — Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Phone OTP alternative — Twilio auth token |
| `TWILIO_FROM_NUMBER` | Phone OTP alternative — Twilio sender number |

`run-all.ps1` / `run-all.sh` print the OTP mode at startup based only on
whether these variables are present (values are never printed):
`Email OTP: REAL ...` / `Email OTP: DEMO ...`, same for Phone OTP, plus
`Payment OTP: follows the same Email/Phone OTP modes above`,
`Razorpay: TEST MODE/DISABLED ...` and `Email notifications: ON/OFF`.

---

## Part 1 — Real Email OTP with Gmail (free)

### Step 1: Turn on 2-Step Verification
1. Open https://myaccount.google.com/security and sign in with the Gmail
   account that will **send** the OTP emails (your own Gmail is fine).
2. Under "How you sign in to Google", open **2-Step Verification** and
   turn it on (follow Google's prompts; you will confirm with your phone).

### Step 2: Create an App Password
1. Still in Google Account -> **Security**, open **App passwords**
   (direct link: https://myaccount.google.com/apppasswords — it only
   appears after 2-Step Verification is on).
2. Type a name, e.g. `ShopKart`, and click **Create**.
3. Google shows a **16-character App Password**. Copy it now — this is
   what goes into `MAIL_PASSWORD`. It is **not** your Gmail account
   password; your normal password will fail with "authentication failed".

### Step 3: Set environment variables on your laptop (PowerShell)
Open PowerShell on your laptop and run these four commands, replacing the
values with yours. Type the App Password directly in PowerShell only —
never in chat or in any file in the repo:

```powershell
[Environment]::SetEnvironmentVariable("MAIL_HOST", "smtp.gmail.com", "User")
[Environment]::SetEnvironmentVariable("MAIL_PORT", "587", "User")
[Environment]::SetEnvironmentVariable("MAIL_USERNAME", "you@gmail.com", "User")
[Environment]::SetEnvironmentVariable("MAIL_PASSWORD", "your-16-char-app-password", "User")
```

(If Google shows the App Password with spaces, entering it without spaces
also works.)

### Step 4: Reopen PowerShell and restart the backend
Environment variables are only picked up by **new** windows:

1. Close PowerShell completely, open a **new** PowerShell window.
2. Stop the old backend windows: close each service window, or run
   `Stop-Process -Name java -Force` in PowerShell.
3. From the `Capstone_Project` folder run `.\run-all.ps1`.
4. Check the first lines: it should print
   `Email OTP: REAL (MAIL_USERNAME + MAIL_PASSWORD set)`.
   If it still says DEMO, the variables were set in an old window — redo
   Step 3, then reopen PowerShell again.

### Step 5: Test it
1. Start the frontend (`cd frontend; npm run dev`) and open
   http://localhost:5173.
2. Click **Register**, register a new account using an email inbox you
   can open (your own Gmail works).
3. The OTP email should arrive in that inbox within a few seconds
   (subject like "Your ShopKart OTP"). **Check the Spam/Promotions folder**
   if you do not see it.
4. Type the 6-digit OTP on the verification screen — you are logged in.
5. Also test **Login -> Email OTP tab**: enter the email, request OTP,
   enter the code from your inbox.

No demo banner on the OTP screen = real email OTP is working. 

---

## Part 2 — Real Phone OTP (SMS)

**Honest cost note:** SMS is **paid per message** — there is no free,
unlimited SMS OTP service. Providers give a small trial credit, after
which each OTP costs a few paise/rupees. For a college demo, email OTP
(free) plus phone OTP in demo mode is usually enough; set up SMS only if
you want the real SMS on your phone and accept the small cost.

### Option A (recommended for India): MSG91
1. Sign up at https://msg91.com and verify your account.
2. In the MSG91 dashboard, copy your **Auth Key**
   (Settings / API section).
3. Create an OTP template: MSG91 dashboard -> **SMS -> Templates** (or the
   OTP/flow section). For sending SMS to Indian numbers you need **DLT
   registration** (TRAI rule): register your entity + template on a DLT
   portal (e.g. via your telecom operator / MSG91's DLT help), get the
   template approved, and use its **Template ID**. This DLT step is
   mandatory for Indian SMS and can take some time — it is a government/
   telecom rule, not a ShopKart limitation.
4. Note your approved **Sender ID** (6 characters, e.g. `SHOPKT`).
5. Set the variables on your laptop (PowerShell, values typed only there):

```powershell
[Environment]::SetEnvironmentVariable("MSG91_AUTH_KEY", "your-msg91-auth-key", "User")
[Environment]::SetEnvironmentVariable("MSG91_TEMPLATE_ID", "your-template-id", "User")
[Environment]::SetEnvironmentVariable("MSG91_SENDER_ID", "SHOPKT", "User")
```

### Option B: Twilio
1. Sign up at https://www.twilio.com and open the Console dashboard.
2. Copy your **Account SID** and **Auth Token** from the dashboard.
3. Get a Twilio phone number (Phone Numbers -> Buy a number) — this is
   the sender number, in international format like `+1xxxxxxxxxx`.
4. **Trial limit:** on a free trial account, SMS can only be sent to
   phone numbers you have **verified** in the Twilio console
   (Phone Numbers -> Verified Caller IDs). Verify your own mobile there
   first, or the SMS will not be delivered. Upgrading (adding balance)
   removes this limit; messages are then charged per SMS.
5. Set the variables on your laptop (PowerShell, values typed only there):

```powershell
[Environment]::SetEnvironmentVariable("TWILIO_ACCOUNT_SID", "your-account-sid", "User")
[Environment]::SetEnvironmentVariable("TWILIO_AUTH_TOKEN", "your-auth-token", "User")
[Environment]::SetEnvironmentVariable("TWILIO_FROM_NUMBER", "+1xxxxxxxxxx", "User")
```

### Restart and test (both options)
1. Close PowerShell, open a **new** PowerShell window.
2. Stop old backend: `Stop-Process -Name java -Force`, then from
   `Capstone_Project` run `.\run-all.ps1`.
3. Check the startup lines: `Phone OTP: REAL (...)`.
4. Open http://localhost:5173 -> **Login -> Phone OTP tab**, enter your
   10-digit mobile number (the number registered on your ShopKart
   account), request OTP, and enter the code that arrives by SMS.

If neither MSG91 nor Twilio variables are set, Phone OTP stays in demo
mode (OTP shown on screen + auth-service console) — the tab still works
for the demo.

---

## Payment OTP (checkout CARD/UPI)

The same `MAIL_*` / `MSG91_*` / `TWILIO_*` variables also power the
**payment OTP** at checkout:

- Paying by **CARD** or **UPI** in the mock checkout asks for a 6-digit
  OTP sent to your email or phone, showing the payment amount
  (email subject: "ShopKart payment OTP"). It is valid for 5 minutes,
  allows 5 wrong attempts, is tied to your user + the exact amount, and
  works only once. Only its BCrypt hash is stored (`payment_otps` table
  in payment-service).
- **Demo mode** (nothing configured): the payment OTP is shown on the
  checkout screen in a labelled demo banner and printed in the
  payment-service console — same as login OTP.
- **Real mode**: set the variables in Part 1/Part 2 above and restart the
  backend (payment-service reads the same variables as auth-service).
  A configured-but-failing provider returns HTTP 502 with the reason
  instead of a fake demo OTP.
- **COD never asks for a payment OTP**, and Razorpay test checkout does
  its own verification instead — see `documentation/payment-setup.md`.
- With `MAIL_USERNAME` + `MAIL_PASSWORD` set you also get order-placed,
  payment-success and delivery-update emails automatically.

---

## Troubleshooting

| Problem | Cause / fix |
|---|---|
| Demo banner still showing on OTP screen | Env vars not set, or backend started from an old PowerShell window. Set the vars, **close and reopen PowerShell**, restart backend (`Stop-Process -Name java -Force`, then `.\run-all.ps1`). Confirm `run-all.ps1` prints `Email OTP: REAL` / `Phone OTP: REAL`. |
| "Authentication failed" / email not sent | `MAIL_PASSWORD` must be the 16-character **App Password**, not your Gmail account password. Also confirm 2-Step Verification is ON, `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, and `MAIL_USERNAME` is the full Gmail address. |
| OTP email not in inbox | Wait ~30 seconds, check **Spam / Promotions** folders, confirm you registered with the correct email address. Use Resend OTP. |
| App passwords page missing | 2-Step Verification is not enabled yet — enable it first (Part 1, Step 1). Some school/work Google accounts block App Passwords; use a personal Gmail. |
| SMS not delivered (MSG91) | DLT template/sender not approved yet, wrong `MSG91_TEMPLATE_ID` / `MSG91_SENDER_ID`, or no MSG91 balance. Check MSG91 dashboard logs. |
| SMS not delivered (Twilio) | Trial account: receiver number not in **Verified Caller IDs**, or wrong `TWILIO_FROM_NUMBER` format (needs `+` country code). Check Twilio Console -> Monitor -> Logs. |
| OTP expired / too many attempts | OTP is valid 5 minutes, max 5 attempts. Click Resend and use the newest code only. |
| `run-all.ps1` says REAL but OTP still demo | You changed vars after starting services. Restart auth-service (or all services) from a fresh PowerShell window. |

## Security checklist
- Secrets live **only** in environment variables on your laptop.
- Never share App Passwords / auth keys / tokens in chat, screenshots,
  code, or Git commits. Screenshot the OTP email/SMS if needed, never the
  secret values.
- To remove a secret: delete the App Password in Google Account, or
  regenerate the key in MSG91/Twilio, and clear the env var, e.g.
  `[Environment]::SetEnvironmentVariable("MAIL_PASSWORD", $null, "User")`.
