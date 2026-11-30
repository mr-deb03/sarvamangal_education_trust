# Deploying to Vercel for testing

> **Staging on the VPS instead** (staging.sarvamangaleducationtrust.org and
> staging.donation.sarvamangaleducationtrust.org): see `deploy/vps/STAGING.md`.

These steps put both sites on Vercel at their own `*.vercel.app` addresses.

- **Nothing on the real domains changes.** `sarvamangaleducationtrust.org` and `donation.…` keep serving the
  current sites.
- **No real money moves.** The donation app uses the **test** API and Easebuzz's **test** mode.
- **Google stays away.** Both test sites are hidden from search engines automatically (`noindex` on every page).

You need a Vercel account signed in with GitHub, which has access to both repos.

## 1. Push the code

```powershell
cd C:\Users\Debasis\Sarvamangal
git add -A
git commit -m "Deploy to Vercel"
git push origin main
```

## 2. The donation app (about 2 minutes)

1. In Vercel, go to **Add New → Project**, import **donation_sarvamangal**, then **Deploy**.
   - Don't add any settings. Without them the app uses the test API and Easebuzz test mode.
2. Copy its address, e.g. `https://donation-sarvamangal.vercel.app`. You'll need it in step 3.

## 3. The website (about 15 minutes)

1. **Create the project.** Go to **Add New → Project**, import **sarvamangal_education_trust**, then **Deploy**.
   - This first version shows the built-in sample content. That's expected.
2. **Photo storage (Vercel Blob).**
   1. In the website project, open the **Storage** tab and click **Create Storage** (on some screens it's
      **Create Database**).
   2. In the list, pick **Blob**. It's Vercel's own storage, listed apart from database makers such as Neon and
      Supabase.
   3. Click **Continue** and set access to **Public**. Payload can't use Private, and this can't be changed later.
   4. Region: **Singapore** (`sin1`) if offered. Name: `sarvamangal-media`.
   5. When connecting it to the project, tick **"Add a read-write token env var to this connection"**.
      - The website needs that `BLOB_READ_WRITE_TOKEN`. Without it the deploy stops with a message telling you to
        add it.

   **If you can't see Blob there:**
   - Open the team's Storage page instead: Vercel's top menu → **Storage**, or `vercel.com/<your-team>/~/stores`.
   - Create the store there. Then on its **Projects** tab use **Connect to Project**, pick the website, and tick the
     same read-write token option.
3. **Database.** Go to **Storage → Create Database → Neon**.
   - Region: **Singapore** (Neon has no Mumbai region). The website runs in Singapore too.
   - Choose Postgres 18 if it's offered.
   - Leave the variable prefix empty, then **Connect**. A prefix also works: the site finds
     `<prefix>DATABASE_URL`, e.g. `DATABASE_URL_DATABASE_URL`.
4. **Copy your content.** On your computer, in the `Sarvamangal` folder, run:

   ```powershell
   npm run copy-to-vercel
   ```

   It asks for three things:

   | It asks for | Where to find it |
   | --- | --- |
   | `DATABASE_URL_UNPOOLED` | website project → **Settings → Environment Variables** → reveal → copy |
   | `BLOB_READ_WRITE_TOKEN` | the same page (it's there only if you ticked the read-write token option in step 2) |
   | the donation app's address | from step 2 of "The donation app" |

   It copies your database (all content and the admin accounts) and checks the copy. It then points the Donate
   buttons at the test donation app and uploads the 1,725 photo files (about 172 MB, a few minutes). At the end it
   prints a **PAYLOAD_SECRET**.
5. **Add the secret and redeploy.**
   - Go to **Settings → Environment Variables** and add `PAYLOAD_SECRET` with the printed value, for Production.
   - Then go to **Deployments → … → Redeploy**.

### Optional: point "Back to website" at the test site

In the donation app's project, go to **Settings → Environment Variables**:
1. Add `VITE_MAIN_SITE_URL` = the website's `*.vercel.app` address.
2. Redeploy.

Without this, the link goes to the current live site.

## 4. Test

- **Website:**
  - The homepage, camp pages and `/about` show their photos.
  - `/admin` signs in with your local admin account.
  - Uploading a big phone photo works.
  - The contact form arrives in admin → **Inbox**.
- **Donating:**
  1. A Donate button opens the test donation app with the amount and cause filled in.
  2. Pay with Easebuzz's test details.
  3. The receipt shows **Confirmed**.

## Good to know

- **Updating:** push to `main` and both projects redeploy by themselves.
- **Content** for the test site is edited in its own `/admin`. It lives in Neon, separate from your computer's
  database.
- **Copying from your computer again:**
  1. Empty the Neon database. In Neon's SQL editor, run `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`.
  2. Run `npm run copy-to-vercel` again.

  It refuses to copy over a database that has other content, so a test site's edits can't be wiped by accident.
  Photos already uploaded are skipped.
- **Schema changes** (a new field or collection):
  1. Run `npm run migrate:create <name>`.
  2. Commit `src/migrations/`.
  3. Push. The deploy applies it.
- **Never put the Blob token in `.env.local`.** Your local site would then save and delete photos in the Vercel
  store.
- **Vercel's free (Hobby) plan** is for non-commercial use. Before going live, check whether the trust needs Pro.

## Going live later

Do these when the test is signed off. Most steps keep the same Vercel projects and the same database.

1. **Live API on the VPS.** It doesn't have the donation app's endpoints yet. See `donation_sarvamangal/README.md` →
   "Deploy the API changes first":
   - Run the SQL file.
   - Copy the 9 files (keep the server's own `app.js`).
   - Restart the API and the scheduler.
   - Set the Easebuzz **production** webhook.
2. **Donation app settings:** set these, then redeploy:
   - `VITE_API_BASE_URL` = `https://api-donation.sarvamangaleducationtrust.org`
   - `VITE_EASEBUZZ_ENV` = `prod`
   - `VITE_MAIN_SITE_URL` = `https://sarvamangaleducationtrust.org`
3. **Old admin portal.** It lives on `donation.…` today. Move it to its own address on the VPS first, e.g.
   `admin.sarvamangaleducationtrust.org`, and add that address to the live API's CORS list.
4. **Domains.** In each project, go to **Settings → Domains** and add the domain:
   - `donation.sarvamangaleducationtrust.org` → donation app.
   - `sarvamangaleducationtrust.org` and `www.…` → website.

   Then set the DNS records Vercel shows. Leave the MX and TXT (email) records alone. Back up WordPress before
   switching.
5. **Website settings:**
   - Add `NEXT_PUBLIC_SITE_URL` = `https://sarvamangaleducationtrust.org`, then redeploy. The site then links to the
     real domain and lets Google in.
   - In `/admin`, go to Site settings → Donate URL and enter `https://donation.sarvamangaleducationtrust.org/`.
6. **Final checks:**
   - Make one small real donation end to end.
   - In Google Search Console, verify the domain and submit `/sitemap.xml`.

The live API only accepts requests from `*.sarvamangaleducationtrust.org` addresses (CORS). Live payments
therefore work only once the donation app is on its real domain.
