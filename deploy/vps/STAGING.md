# Staging on the VPS

Two staging sites on the VPS (`147.79.68.214`), next to the donation APIs already running there:

| Site | Address | How it runs |
| --- | --- | --- |
| Website + `/admin` | https://staging.sarvamangaleducationtrust.org | Next.js under pm2 (`sarvamangal-staging`, port 3200) behind Apache; its own Postgres database and photo folder on the VPS |
| Donation app | https://staging.donation.sarvamangaleducationtrust.org | Built files (`dist/`) served by Apache; uses the **test** API and Easebuzz **test** mode |

- **Hidden from search:** both sites tell search engines not to index them.
- **No real money:** a donation on staging takes no real money.
- **Commands** are for the VPS's `root` account, the same one the API runs under.
- **Files this guide uses:** `deploy/vps/` in each repo.

## 1. DNS (once)

At the domain's DNS provider, add two **A** records, both pointing to `147.79.68.214`:

| Name | Points to |
| --- | --- |
| `staging` | `147.79.68.214` |
| `staging.donation` | `147.79.68.214` |

They can take a few minutes to an hour to work. Check with `nslookup staging.sarvamangaleducationtrust.org 8.8.8.8`.

## 2. Push the code (from your computer)

```powershell
cd C:\Users\Debasis\Sarvamangal
git add -A; git commit -m "VPS staging"; git push origin main
cd C:\Users\Debasis\donation_sarvamangal
git add -A; git commit -m "VPS staging"; git push origin main
```

## 3. Prepare the VPS (once)

Sign in: `ssh root@147.79.68.214`. Then run the steps below.

**1. Node 24, without touching the Node the API uses.** nvm installs it for this account, and the deploy scripts switch to it themselves. Afterwards, point nvm's default back at the Node the API runs on, so new SSH sessions behave as before:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
. ~/.nvm/nvm.sh && nvm install 24
# The Node the running API uses (its path shows the version, e.g. …/node/v18.20.4/bin/node):
for p in $(pgrep -f "app.js|maintenance_job_scheduler"); do readlink -f /proc/$p/exe; done | sort -u
nvm alias default 18.20.4     # ← that version. If the path is /usr/bin/node instead: nvm unalias default
```

Staging gets **its own pm2** (installed under Node 24, home `~/.pm2-staging`, boot service `pm2-staging`). The deploy script sets that up itself. Never run `pm2 update` or a plain `pm2 startup` for staging: those act on the API's pm2.

**2. Apache modules, and a free port for the website:**

```bash
a2enmod proxy proxy_http headers rewrite ssl
ss -ltnp | grep -q ':3200 ' && echo "port 3200 is taken: pick another (STAGING_PORT + the Apache file)" || echo "port 3200 is free"
```

**3. A database for the staging website.** Choose a strong password and note it:

```bash
sudo -u postgres psql -c "CREATE USER sarvamangal_staging WITH PASSWORD 'CHOOSE-A-PASSWORD';" \
                      -c "CREATE DATABASE sarvamangal_staging OWNER sarvamangal_staging;"
```

If `sudo -u postgres` fails, Postgres isn't installed on this server: run `apt install postgresql`, then repeat the command.

**4. The code.** If the GitHub repos are private, add the VPS's SSH key on GitHub first (a deploy key):

```bash
cd /var/www
git clone https://github.com/mr-deb03/sarvamangal_education_trust.git sarvamangal
git clone https://github.com/mr-deb03/donation_sarvamangal.git
cp sarvamangal/deploy/vps/env.staging.example sarvamangal/.env.local
nano sarvamangal/.env.local        # set the password from step 3 in DATABASE_URI
```

## 4. Copy your content (from your computer, once)

This copies your database (content, admin accounts) and photos into the staging database and folder.

**1. Open a tunnel to the VPS database.** In one PowerShell window, run this and keep it open:

```powershell
ssh -N -L 15432:127.0.0.1:5432 root@147.79.68.214
```

**2. Copy the database.** In a second window, in the `Sarvamangal` folder:

```powershell
npm run copy-content
```

It asks three questions:
- **Question 1:** `postgres://sarvamangal_staging:CHOOSE-A-PASSWORD@localhost:15432/sarvamangal_staging`
- **Question 2:** press **Enter**. Photos go as a folder, in step 3 below.
- **Question 3:** `https://staging.donation.sarvamangaleducationtrust.org`

It ends by printing a `PAYLOAD_SECRET=…` line. On the VPS, put that line into `/var/www/sarvamangal/.env.local`. You can close the tunnel window afterwards.

If the VPS runs an older Postgres than your computer (18), the copy may print a few errors. The photo/camp/user count it prints at the end decides whether the copy worked.

**3. Copy the photos** (about 172 MB). From the `Sarvamangal` folder:

```powershell
tar -czf media.tgz media
scp media.tgz root@147.79.68.214:/var/www/sarvamangal/
Remove-Item media.tgz
```

Then unpack them on the VPS:

```bash
cd /var/www/sarvamangal && tar -xzf media.tgz && rm media.tgz
```

## 5. Start both sites (on the VPS)

**1. Build and start both sites:**

```bash
cd /var/www/sarvamangal && bash deploy/vps/deploy-staging.sh
cd /var/www/donation_sarvamangal && bash deploy/vps/deploy-staging.sh
```

If the website's build stops with `Killed`, the server ran out of memory. Add swap once, then run the script again:
`fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab`

**2. HTTPS certificates first.** They need the DNS records from step 1 to work.

This VPS's Apache listens on 443 (and 8088), **not on port 80**, so certbot's Apache mode can't do its check here. Its standalone mode runs its own little web server on the free port 80 instead, and renewals do the same:

```bash
certbot certonly --standalone -d staging.sarvamangaleducationtrust.org
certbot certonly --standalone -d staging.donation.sarvamangaleducationtrust.org
```

**3. Then point Apache at the two sites.** Both are served over HTTPS on 443, like the other sites here. The config test runs first, so a mistake can't take the other sites down:

```bash
cp /var/www/sarvamangal/deploy/vps/apache/staging.sarvamangaleducationtrust.org.conf /etc/apache2/sites-available/
cp /var/www/donation_sarvamangal/deploy/vps/apache/staging.donation.sarvamangaleducationtrust.org.conf /etc/apache2/sites-available/
a2ensite staging.sarvamangaleducationtrust.org staging.donation.sarvamangaleducationtrust.org
apache2ctl configtest && systemctl reload apache2
```

**4. Start after a reboot.** The boot service is staging's own (`pm2-staging`), separate from the API's:

```bash
. ~/.nvm/nvm.sh && nvm use 24
PM2_HOME=/root/.pm2-staging pm2 startup systemd --service-name pm2-staging
PM2_HOME=/root/.pm2-staging pm2 save
grep -E "^(Environment=PM2_HOME|PIDFile)" /etc/systemd/system/pm2-staging.service
```

The last line must show `/root/.pm2-staging` on both lines. If it shows `/root/.pm2`, the service would start a second pm2 on the API's processes at the next reboot. That happens if `--hp` is added to the startup command. Fix both lines to `/root/.pm2-staging`, then run `systemctl daemon-reload`.

## 6. Check

- **Website:** https://staging.sarvamangaleducationtrust.org shows its photos.
- **Admin:** `/admin` signs in with the same account as on your computer.
- **Donating:** a Donate button opens https://staging.donation.sarvamangaleducationtrust.org with the amount filled in. Pay with Easebuzz's test details, and check the receipt shows **Confirmed**.
- **Easebuzz:** if its test window won't open on the staging address, add `staging.donation.sarvamangaleducationtrust.org` as an allowed website in Easebuzz's **test** dashboard.
- **Hidden from search:** `curl -sI https://staging.sarvamangaleducationtrust.org | grep -i x-robots` prints `noindex, nofollow`.

## Updating staging later

- **New code:**
  1. Push to GitHub.
  2. On the VPS, run that project's `bash deploy/vps/deploy-staging.sh`. The website's script also applies any new database migrations.
- **Content:** edit it in the staging `/admin`. It's the staging site's own copy, so your computer's database doesn't change.
- **Logs:**
  - Website: `. ~/.nvm/nvm.sh && nvm use 24 && PM2_HOME=~/.pm2-staging pm2 logs sarvamangal-staging`
  - Apache: `/var/log/apache2/staging-*.log`
