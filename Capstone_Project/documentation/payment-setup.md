# ShopKart — Real Payments Setup (Razorpay Test Mode + Payment OTP)

ShopKart checkout has two payment paths:

1. **Razorpay test checkout (real gateway, test money):** when
   `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` are set, checkout opens the
   real Razorpay window. You pay with Razorpay's **test card / test UPI**
   below — no real money moves. The backend creates the Razorpay order,
   and after payment it verifies Razorpay's signature (HMAC-SHA256) before
   recording the payment as SUCCESS.
2. **Mock card/UPI + payment OTP (default, nothing configured):** when the
   Razorpay keys are not set, checkout uses ShopKart's own card/UPI form
   plus a **payment OTP** step (see below). This always works for the demo.

`run-all.ps1` / `run-all.sh` print the mode at startup based only on
whether the variables are present (values are never printed):
`Razorpay: TEST MODE ...` or `Razorpay: DISABLED ... (mock+OTP)`.

> **Security rule (read first):** `RAZORPAY_KEY_SECRET` is a secret. Set it
> **only** as an environment variable on your own laptop. **Never** paste it
> in chat, never put it in code, never commit it to Git/GitHub. The
> `RAZORPAY_KEY_ID` is the public key id (it is sent to the browser for
> Checkout), but treat the pair carefully anyway. If the secret is ever
> shared by mistake, regenerate the keys in the Razorpay dashboard
> immediately.

Environment variable names used by ShopKart (exact spelling):

| Variable | Used for |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay public key id (test mode: starts with `rzp_test_`) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key — **server-side only, never share** |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | Payment OTP by email + order/payment/delivery emails (see `otp-setup.md`) |
| `MSG91_*` / `TWILIO_*` | Payment OTP by SMS (see `otp-setup.md`) |

---

## Part 1 — Razorpay test-mode keys (free)

### Step 1: Create a Razorpay account
1. Open https://razorpay.com and click **Sign Up**.
2. Register with your email and mobile number, and verify them.
3. You land on the Razorpay Dashboard. A new account starts in
   **Test Mode** — that is exactly what ShopKart needs. You do **not**
   need to activate live payments, submit KYC, or add a bank account for
   test mode.

### Step 2: Generate test API keys
1. In the dashboard, make sure the **Test Mode** toggle (top area of the
   dashboard) is **ON**.
2. Go to **Settings → API Keys** (in some dashboard versions:
   **Settings → Payments → API Keys**, or search "API Keys").
3. Click **Generate Test Key** (or **Regenerate Key** if keys already
   exist). Razorpay shows:
   - **Key Id** — looks like `rzp_test_xxxxxxxxxxxxxx`
   - **Key Secret** — shown **only once** on this screen. Copy both now.
     If you lose the secret, regenerate the key pair and use the new one.

### Step 3: Set environment variables on your laptop (PowerShell)
Open PowerShell on your laptop and run these two commands, replacing the
values with yours. Type the secret directly in PowerShell only — never in
chat or in any file in the repo:

```powershell
[Environment]::SetEnvironmentVariable("RAZORPAY_KEY_ID", "rzp_test_your-key-id", "User")
[Environment]::SetEnvironmentVariable("RAZORPAY_KEY_SECRET", "your-key-secret", "User")
```

### Step 4: Reopen PowerShell and restart the backend
Environment variables are only picked up by **new** windows:

1. Close PowerShell completely, open a **new** PowerShell window.
2. Stop the old backend windows: close each service window, or run
   `Stop-Process -Name java -Force` in PowerShell.
3. Rebuild if you pulled new code (`.\build-all.ps1`), then from the
   `Capstone_Project` folder run `.\run-all.ps1`.
4. Check the first lines: it should print
   `Razorpay: TEST MODE (RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET set)`.
   If it still says DISABLED, the variables were set in an old window —
   redo Step 3, then reopen PowerShell again.

### Step 5: Test a payment
1. Start the frontend (`cd frontend; npm run dev`) and open
   http://localhost:5173. Log in, add products to the cart, and check out.
2. Choose the Razorpay/card/UPI payment option — the real Razorpay
   Checkout window opens (it says test mode).
3. Pay with a Razorpay **test** instrument:

   | Method | Test value |
   |---|---|
   | Test card number | `4111 1111 1111 1111` |
   | Card expiry | Any future date, e.g. `12/30` |
   | Card CVV | Any 3 digits, e.g. `123` |
   | Card name | Any name |
   | Test UPI (success) | `success@razorpay` |
   | Test UPI (failure) | `failure@razorpay` |

   Razorpay may show its own test OTP/bank page for the test card —
   follow the on-screen test instructions (usually a **Success** button).
4. After success you return to ShopKart with the order confirmed. In the
   Razorpay dashboard (**Transactions → Payments**, Test Mode) you can see
   the test payment — good screenshot evidence for the demo.
5. Try `failure@razorpay` once too, to see the failure path: no payment is
   recorded as SUCCESS for a failed/cancelled checkout.

No real money is charged in test mode, ever. The test card/UPI above only
work in test mode.

---

## Part 2 — Payment OTP (mock card/UPI checkout)

When Razorpay is **not** configured, paying by **CARD** or **UPI** asks for
a 6-digit **payment OTP** before the payment is recorded — the same idea
as a bank's OTP step:

1. At checkout you choose Email or Phone and request the OTP.
2. **Real mode:** if `MAIL_USERNAME` + `MAIL_PASSWORD` are set, the OTP
   arrives by email (subject "ShopKart payment OTP", with the amount); if
   MSG91/Twilio are set, it arrives by SMS. Same variables and setup as
   login OTP — see `documentation/otp-setup.md`.
3. **Demo mode:** if nothing is configured, the OTP is shown on the
   checkout screen in a labelled demo banner and printed in the
   payment-service console.
4. The OTP is valid for **5 minutes**, allows **5 wrong attempts**, is
   tied to your user and the exact payment amount, and can be used only
   once. Only its BCrypt hash is stored in the `payment_otps` table.
5. **Cash on Delivery (COD) never asks for a payment OTP**, and neither
   does Razorpay checkout (Razorpay does its own verification).

If email/SMS is configured but sending fails (wrong App Password, no SMS
balance, …), the API returns an error (HTTP 502) with the reason instead
of pretending the OTP was sent — fix the configuration and request a new
OTP. It never silently falls back to showing the demo OTP.

## Part 3 — Email notifications

With `MAIL_USERNAME` + `MAIL_PASSWORD` set (same Gmail App Password setup
as `otp-setup.md`), ShopKart also sends, in the background:

- **Order placed** — invoice summary email (items, total, estimated
  delivery) from order-service.
- **Payment successful** — amount, method and transaction id from
  payment-service.
- **Delivery updates** — each stage change (Confirmed → Shipped → Out for
  delivery → Delivered) from delivery-service.

`run-all.ps1` prints `Email notifications: ON/OFF` at startup. If email is
not configured, or a send fails, shopping still works normally — the
failure is only written to that service's console log. Check the
Spam/Promotions folder if an email does not appear.

---

## Live mode warning (do not use for the capstone)

- **Live mode charges real money.** Activating it needs full KYC/business
  verification and a bank account in the Razorpay dashboard, and live keys
  (`rzp_live_...`) must be protected like bank credentials.
- ShopKart is built and tested for **test mode** keys. Do not put live
  keys into this project, and never use a real card/UPI to "test" a live
  integration for a college demo.
- If you ever generated live keys by mistake, keep the secret out of chat,
  screenshots and Git, and regenerate it if it was exposed.

## Troubleshooting

| Problem | Cause / fix |
|---|---|
| `run-all.ps1` says Razorpay DISABLED | Env vars not set, or backend started from an old PowerShell window. Set the vars, **close and reopen PowerShell**, restart backend. Confirm it prints `Razorpay: TEST MODE`. |
| Razorpay window does not open / "Razorpay not configured" | Keys missing or payment-service not restarted after setting them. Check the two variable names spelling: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`. |
| "Razorpay rejected the order request (HTTP 401)" | Wrong key pair, or live/test keys mixed. Regenerate **Test Mode** keys (Settings → API Keys with Test Mode ON) and set both variables again. |
| Test card declined | Use `4111 1111 1111 1111` with a **future** expiry and any CVV, in Test Mode. A real card will not work in test mode. |
| Payment OTP email not arriving | Same checks as login OTP: App Password (not Gmail password), Spam folder, restart payment-service after setting `MAIL_*`. See `otp-setup.md`. |
| "Payment OTP amount does not match" | The cart total changed after the OTP was requested. Request a fresh OTP for the final amount. |
| OTP expired / too many attempts | OTP is valid 5 minutes, max 5 attempts. Request a new OTP and use the newest code only. |

## Security checklist
- Secrets live **only** in environment variables on your laptop.
- Never share `RAZORPAY_KEY_SECRET`, App Passwords or SMS keys in chat,
  screenshots, code, or Git commits. Screenshot the Razorpay test payment
  and OTP emails if needed, never the secret values.
- To remove a secret: regenerate the key in Razorpay (or delete the App
  Password in Google Account) and clear the env var, e.g.
  `[Environment]::SetEnvironmentVariable("RAZORPAY_KEY_SECRET", $null, "User")`.
