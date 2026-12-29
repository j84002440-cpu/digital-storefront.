# Digital Storefront

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Supabase, checkout, and admin setup

1. Create a Supabase project and copy the example environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase API settings. Set the server-only `SUPABASE_SECRET_KEY` for checkout, webhook, download, and payout routes; it must never be exposed to the browser. Existing deployments may continue using `SUPABASE_SERVICE_ROLE_KEY` until migrated.

2. Run every SQL file in `supabase/migrations/` in timestamp order in the Supabase SQL Editor. The migrations create profiles and stores, owner-scoped media and products, published storefront access, buyer/seller orders, idempotent payment-webhook handling, and platform-admin payout reconciliation. Product cover images are public; product files remain private and are served through a short-lived signed URL only after checking the buyer's paid order.

3. In Supabase **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`. Add the corresponding production callback URL before deployment.

4. Enable email confirmations and configure custom SMTP under **Authentication → SMTP Settings**. Supabase’s built-in email provider is limited to 2 emails per hour per project, so repeated signup or recovery tests may be rate-limited until the window resets. Buyers sign in with a verified account; orders and downloads are tied to that account.

5. For Safepay sandbox checkout, set the server-only `SAFEPAY_SECRET_KEY`, `SAFEPAY_API_KEY`, and `SAFEPAY_HMAC_SECRET`, set `SAFEPAY_ENVIRONMENT=sandbox`, and set `APP_BASE_URL=http://localhost:3000`. Configure the Safepay webhook endpoint as `<APP_BASE_URL>/api/webhooks/safepay` for `payment.succeeded` and `payment.failed`; copy that endpoint's shared HMAC secret into `SAFEPAY_HMAC_SECRET`. Use Safepay's production keys, live endpoint, and HTTPS application URL only when ready to go live.

6. To enable the admin portal, promote a trusted existing account from the Supabase SQL Editor after signup:

   ```sql
   update public.profiles
   set is_platform_admin = true
   where id = (select id from auth.users where email = 'admin@example.com');
   ```

   The role cannot be changed by authenticated users. The admin portal reports gross paid volume and lets an operator record an already-completed creator transfer with its amount and reference. It does not invent a commission/payout rate or initiate a bank transfer.

Restart the Next.js server after changing `.env.local`. **My Store** and **Products** are persisted, published storefronts are available at `/<store-username>` and `/<store-username>/<product-slug>`, and authenticated buyers can check out one creator's products at a time, view orders at `/account/orders`, and retrieve paid downloads. Creator orders are at `/dashboard/orders`; platform operations are at `/admin`. The app never treats a return redirect as payment proof—only a valid Safepay HMAC webhook can mark an order paid.

Live Supabase and Safepay flows require the project credentials, applied migrations, and registered webhook above. Without those external settings, real registration, database, payment, webhook, download, and payout transactions cannot be exercised locally.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
