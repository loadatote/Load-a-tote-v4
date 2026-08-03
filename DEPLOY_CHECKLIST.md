# Click-by-click deployment checklist

## Part 1 — use a clean GitHub repository

1. Download and unzip this project.
2. Go to GitHub.
3. Select the **+** button.
4. Select **New repository**.
5. Name it `load-a-tote-complete-v4`.
6. Select **Create repository**.
7. Select **uploading an existing file**.
8. Upload every file and folder from inside this project folder.
9. Select **Commit changes**.

Using a new repository prevents old files from being compiled again.

## Part 2 — prepare Supabase

1. Open the Supabase project.
2. Select **SQL Editor** on the left.
3. Select **New query**.
4. On the computer, open `supabase/schema.sql`.
5. Copy everything in that file.
6. Paste it into Supabase.
7. Select **Run**.
8. Confirm Supabase reports success.
9. Select **Authentication**.
10. Select **Providers**.
11. Confirm **Email** is enabled.

## Part 3 — deploy on Render

1. Open Render.
2. Select **New +**.
3. Select **Web Service**.
4. Connect the new GitHub repository.
5. Choose the **Free** instance type.
6. Set Runtime to **Node**.
7. Use this Build Command:

```text
npm install --include=dev --no-audit --no-fund && npm run build
```

8. Use this Start Command:

```text
npm start
```

9. Add these Environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OWNER_EMAILS
OWNER_ALERT_EMAILS
```

10. Select **Create Web Service** or **Deploy**.
11. Wait until the deploy status says **Live**.

## Part 4 — finish Supabase URL settings

1. Copy the live Render website address.
2. Return to Supabase.
3. Select **Authentication**.
4. Select **URL Configuration**.
5. Paste the Render address into **Site URL**.
6. Add the same address under **Redirect URLs**.
7. Save.

## Part 5 — test the public site

1. Open the Render website in a private/incognito browser window.
2. Confirm the first page is **Products**.
3. Confirm all six tote products and pictures appear without logging in.
4. Add a tote to Cart.
5. Open Cart.
6. Continue to Checkout.
7. Enter test customer, billing, and delivery information.
8. Place the order.
9. Confirm the bill of sale opens.

## Part 6 — test owner login

1. Select **Login**.
2. Create the owner account if it does not already exist.
3. Use the exact email entered in `OWNER_EMAILS`.
4. Confirm the email if Supabase asks.
5. Log in.
6. Confirm the app opens the owner Dashboard and shows order-status totals.
7. Select **Orders**.
8. Open the test bill of sale.
9. Change the status and save.
10. Open the public bill-of-sale link again and confirm the status updates.

## If Render still shows an old-file error

1. Confirm the Render service is connected to the new repository.
2. In Render, select **Manual Deploy**.
3. Select **Clear build cache & deploy**.
4. Confirm the failed log does not mention old paths such as `app/admin`, `lib/mockProducts`, `lib/notify`, `PriceTable`, or `clsx`.
