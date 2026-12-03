# Going live on the VPS

The real website, **https://sarvamangaleducationtrust.org**, moves from the old WordPress site (Hostinger
shared hosting) to the VPS (`147.79.68.214`), next to staging and the donation API.

| | Live | Staging (unchanged) |
| --- | --- | --- |
| Address | https://sarvamangaleducationtrust.org (www → the same) | https://staging.sarvamangaleducationtrust.org |
| Folder on the VPS | `/var/www/sarvamangal-live` | `/var/www/sarvamangal` |
| pm2 process, port | `sarvamangal-live`, 3300 | `sarvamangal-staging`, 3200 |
| Database | `sarvamangal_live` | `sarvamangal_staging` |
| Search engines | let in | kept out |

- **Donate buttons** go to https://donation.sarvamangaleducationtrust.org/, the same donation portal the
  WordPress site uses, so donations keep working exactly as today.
- **Email doesn't change.** It's Hostinger's (the MX records), and nothing here touches it.
- **The WordPress site isn't deleted.** It stays in Hostinger; only the address stops pointing at it.
- **Commands** run on the VPS as `root`, unless a step says "on your computer".

Steps 1–4 build the live site on the VPS where nobody can see it yet. Step 5, at Hostinger, is the moment
it goes public. Step 6 follows straight after.

## Before you start

**1. Back up WordPress.** In Hostinger's hPanel: **Websites → sarvamangaleducationtrust.org → Backups**, and
download a backup of the files and the database.

**2. Note the current DNS records,** to put them back if needed (see "Going back" below). As of 3 Dec 2026:

| Type | Name | Points to |
| --- | --- | --- |
| A | `@` | `93.127.173.80` and `147.79.69.24` (Hostinger) |
| AAAA | `@` | Hostinger IPv6 addresses |
| CNAME | `www` | `www.sarvamangaleducationtrust.org.cdn.hstgr.net` (Hostinger's CDN) |

## 1. Push the code (on your computer)

```powershell
cd C:\Users\Debasis\Sarvamangal
git add -A; git commit -m "Live site on the VPS"; git push origin main
```

## 2. Database and code (on the VPS)

`ssh root@147.79.68.214`, then:

**1. The live database.** Choose a strong password for it and note it. The command asks for the Postgres
admin (`postgres`) password first:

```bash
sudo -u postgres psql -c "CREATE USER sarvamangal_live WITH PASSWORD 'CHOOSE-A-PASSWORD';" \
                      -c "CREATE DATABASE sarvamangal_live OWNER sarvamangal_live;"
```

**2. The code, in its own folder:**

```bash
cd /var/www
git clone https://github.com/mr-deb03/sarvamangal_education_trust.git sarvamangal-live
cp sarvamangal-live/deploy/vps/env.live.example sarvamangal-live/.env.local
nano sarvamangal-live/.env.local        # put the password from step 1 into DATABASE_URI
```

## 3. Copy your content (on your computer)

This copies your computer's database (content and admin account) into the live database.

**1. Open a tunnel to the VPS database.** In one PowerShell window, run this and keep it open:

```powershell
ssh -N -L 15432:127.0.0.1:5432 root@147.79.68.214
```

**2. Copy the database.** In a second window, in the `Sarvamangal` folder:

```powershell
npm run copy-content
```

It asks three questions:
- **Question 1:** `postgres://sarvamangal_live:CHOOSE-A-PASSWORD@localhost:15432/sarvamangal_live`
- **Question 2:** press **Enter**. Photos go as a folder, below.
- **Question 3:** `https://donation.sarvamangaleducationtrust.org`

It ends by printing a `PAYLOAD_SECRET=…` line. On the VPS, put that line into
`/var/www/sarvamangal-live/.env.local`. Then close the tunnel window.

**3. Copy the photos.** From the `Sarvamangal` folder:

```powershell
tar -czf media.tgz media
scp media.tgz root@147.79.68.214:/var/www/sarvamangal-live/
Remove-Item media.tgz
```

Then on the VPS:

```bash
cd /var/www/sarvamangal-live && tar -xzf media.tgz && rm media.tgz
```

## 4. Build and start it (on the VPS)

```bash
cd /var/www/sarvamangal-live && bash deploy/vps/deploy-live.sh
curl -s http://127.0.0.1:3300/ | grep -o "<title>[^<]*"     # should print the homepage title
```

It's running now, but only the VPS can reach it. The boot service staging set up (`pm2-staging`) also
starts it after a reboot.

## 5. Point the domain at the VPS (Hostinger) — the site goes public here

In hPanel:

**1. Turn off Hostinger's CDN** for the website: **Websites → sarvamangaleducationtrust.org → Performance →
CDN → Disable**. While it's on, Hostinger keeps answering for the domain itself.

**2. Change the DNS records:** **Domains → sarvamangaleducationtrust.org → DNS / Nameservers → DNS records:**

| Do | Type | Name | Points to |
| --- | --- | --- | --- |
| Change to | A | `@` | `147.79.68.214` (delete any other `@` A record) |
| Delete | AAAA | `@` | all of them — otherwise phones on IPv6 still reach WordPress |
| Replace the CNAME with | A | `www` | `147.79.68.214` |

**Leave everything else as it is**: MX and TXT (email), and the `donation`, `api-donation`, `staging`,
`staging.donation` records.

**3. Wait until the world sees it** (a few minutes, up to an hour). Both must print only `147.79.68.214`:

```bash
nslookup sarvamangaleducationtrust.org 8.8.8.8
nslookup www.sarvamangaleducationtrust.org 8.8.8.8
```

## 6. HTTPS, then switch Apache on (on the VPS) — straight after step 5

Until this step, visitors who already reach the VPS get a security warning, so don't wait.

```bash
certbot certonly --standalone -d sarvamangaleducationtrust.org -d www.sarvamangaleducationtrust.org
cp /var/www/sarvamangal-live/deploy/vps/apache/sarvamangaleducationtrust.org.conf /etc/apache2/sites-available/
a2ensite sarvamangaleducationtrust.org
apache2ctl configtest && systemctl reload apache2
```

If certbot can't verify a name, its DNS hasn't changed yet: wait a few minutes and run it again. The config
test runs before the reload, so a mistake can't take the other sites down.

## 7. Check

- https://sarvamangaleducationtrust.org shows the new site with its photos; `https://www.…` lands there too.
- **Admin:** `/admin` signs in with the same account as on your computer. Delete any test messages in the
  **Inbox**.
- **Old addresses still work:** https://sarvamangaleducationtrust.org/health/ opens the Health cause page.
- **Donating:** a Donate button opens https://donation.sarvamangaleducationtrust.org/.
- **Search engines are let in:** `curl -s https://sarvamangaleducationtrust.org/robots.txt` shows
  `Allow: /` and the sitemap.

## 8. Tell Google

In [Google Search Console](https://search.google.com/search-console): add the domain
`sarvamangaleducationtrust.org` (verify with the TXT record it gives you, added in Hostinger's DNS), then
**Sitemaps → add** `https://sarvamangaleducationtrust.org/sitemap.xml`.

## Going back

If something is badly wrong after step 5: in Hostinger, put the DNS records back as noted under "Before you
start" and turn the CDN on again. The WordPress site answers again within minutes to an hour.

## Updating the live site later

- **New code:** push, deploy **staging** first and check it, then:
  `cd /var/www/sarvamangal-live && bash deploy/vps/deploy-live.sh`. The script also applies any new database
  migrations.
- **Content:** edit it at https://sarvamangaleducationtrust.org/admin. The live site has its own database:
  edits there don't reach staging or your computer, and theirs don't reach it.
- **Logs:**
  - Website: `. ~/.nvm/nvm.sh && nvm use 24 && PM2_HOME=~/.pm2-staging pm2 logs sarvamangal-live`
  - Apache: `/var/log/apache2/sarvamangal-live-*.log`
