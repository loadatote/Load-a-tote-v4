# Load A Tote Moving Solutions

Version **4.1.0** is a clean replacement repository for the Load A Tote ordering website. It is designed for GitHub, Supabase, and a Render Node web service.

## What is included

### Public customer experience

- The website opens directly on **Products**.
- Products, Cart, and Checkout are public; an owner login is not required to shop or place an order.
- Six visually scaled local tote illustrations are included for 12, 17, 27, 35, 45, and 65 gallon products.
- Each product shows stock status and pricing for 1 day, 3 days, 1 week, 2 weeks, 1 month, and 2 months.
- Customers can select quantities, review the shopping cart, choose a rental period, and proceed to Checkout.
- Checkout collects customer details, billing details, delivery instructions, email/SMS preference, and invoice/pay-on-delivery preference.
- Creating an order generates a private, printable bill of sale.
- The customer bill of sale checks for status changes every 30 seconds.
- Customers may optionally create a Supabase email/password account, but an account is not required to place an order.

### Owner experience

- The owner is **not** treated as logged in merely because the website was opened or an owner email exists in Render.
- The owner must manually sign in with a real Supabase email/password account.
- The signed-in email must exactly match an address in the private Render `OWNER_EMAILS` variable.
- A successful owner login goes directly to `/owner`, the Dashboard.
- The public header shows **Login** while logged out. **Owner Dashboard** appears only after the server verifies the logged-in account as an owner.
- Owner login is stored in browser `sessionStorage`, not permanent local storage. A new browser session requires a new login.
- The owner navigation has large working buttons for **Dashboard, Orders, Products, Customers, and Reports**.
- Dashboard and Orders refresh automatically every 30 seconds.
- The owner can open each bill of sale, update status, save an internal note, print it, and open the customer-facing status page.
- The owner can change all six rental prices, edit descriptions, and mark each tote size in or out of stock.
- New-order and customer-status notifications are stored in Supabase for the owner dashboard.

### Branding

- The supplied Load A Tote banner appears at the top of every page.
- The supplied circular logo is a clickable home button that returns to Products.
- A dim branded background appears behind the interface on all pages.
- Product pictures are local files, so the catalog does not rely on outside image links.

## Important: use this as a complete replacement

Do **not** merge this repository into the old broken project. Old files such as these caused the repeated build errors:

```text
app/admin/page.tsx
lib/mockProducts.ts
lib/notify.ts
components/PriceTable.tsx
older components/OwnerTabs.tsx files that import clsx
```

The safest deployment is:

1. Create a **new GitHub repository**.
2. Upload everything from inside this project folder.
3. Connect Render to the new repository.

If the existing GitHub repository must be reused, delete all old files and folders first, then upload this entire project. Uploading over the old repository can leave stale files that Next.js will still compile.

## Supabase setup

1. Sign in to Supabase and open the project.
2. Select **SQL Editor**.
3. Select **New query**.
4. Open `supabase/schema.sql` from this project.
5. Copy the entire SQL file.
6. Paste it into the Supabase SQL Editor.
7. Select **Run** and wait for success.
8. Open **Authentication** → **Providers**.
9. Confirm **Email** is enabled.
10. After Render gives you the live website address, open **Authentication** → **URL Configuration**.
11. Put the Render address in **Site URL**.
12. Add the same address under **Redirect URLs**.

The SQL file supports both a new database and the earlier starter schema. It creates or upgrades products, orders, order items, notifications, and order-status history; seeds all six products; and removes the earlier public order-reading policies.

## Required Render environment variables

In Render, open the web service, select **Environment**, and add:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OWNER_EMAILS
OWNER_ALERT_EMAILS
```

Use the exact owner login email in `OWNER_EMAILS`. Multiple owner emails can be separated by commas. `OWNER_ALERT_EMAILS` may contain the same address; if it is empty, the app falls back to `OWNER_EMAILS`.

Optional live email through Resend:

```text
RESEND_API_KEY
NOTIFICATION_FROM_EMAIL
```

Optional live SMS through Twilio:

```text
TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN
TWILIO_FROM
```

Orders and status notifications are still stored inside Supabase when Resend and Twilio are not configured.

## Render settings

- Runtime: **Node**
- Node version: **20**
- Build command:

```bash
npm install --include=dev --no-audit --no-fund && npm run build
```

- Start command:

```bash
npm start
```

A `render.yaml` file is included with these settings.

## First owner login

1. Open the deployed website in a private/incognito window.
2. Confirm Products are visible before logging in.
3. Select **Login**.
4. Select **Create account** if the owner account does not exist.
5. Use the exact email entered in Render under `OWNER_EMAILS`.
6. Confirm the email if Supabase requires confirmation.
7. Return to the Login page and manually sign in.
8. The app verifies the email on the server and opens the owner Dashboard.

## Payment note

This build does not collect or store card numbers. It supports **Invoice** and **Pay on delivery**. A hosted payment provider such as Stripe should be added before accepting credit-card payments.

## Local commands

```bash
npm install
npm run typecheck
npm run build
```

See `DEPLOY_CHECKLIST.md` for a shorter click-by-click deployment list and `AUDIT_REPORT.md` for the completed source review.
