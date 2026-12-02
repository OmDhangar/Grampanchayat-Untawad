# VPS Deployment Guide (Backend + Secured Local Storage + Vercel Frontend)

This guide covers deploying `Backend/` from scratch on an Ubuntu VPS (22.04 / 24.04 LTS) paired with the frontend hosted on Vercel.

---

## 1. Initial VPS Hardening & Packages

SSH into your VPS as `root` and create a non-root deploy user:

```bash
apt update && apt upgrade -y
adduser deploy
usermod -aG sudo deploy

# Copy SSH authorized_keys from root to deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

Configure UFW firewall (only SSH, HTTP, HTTPS open — port 8000 stays private on `127.0.0.1`):

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
ufw status
```

Install Fail2Ban, Git, Nginx, Certbot, and Node.js 20 LTS:

```bash
apt install -y git nginx certbot python3-certbot-nginx fail2ban curl
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
npm install -g pm2
node -v   # v20.x
```

---

## 2. GitHub Configuration (Deploy Key on VPS)

Switch to the `deploy` user and create a dedicated read-only SSH deploy key for GitHub:

```bash
su - deploy
ssh-keygen -t ed25519 -C "vps-untawad-deploy" -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub
```

1. Open GitHub repo: `https://github.com/OmDhangar/Grampanchayat-Untawad/settings/keys`
2. Click **Add deploy key**, paste the public key, and leave **Allow write access** unchecked.
3. Configure `~/.ssh/config` on the VPS:

```bash
cat <<'EOF' > ~/.ssh/config
Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/github_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
ssh -T git@github.com
```

Clone the repository into `/var/www/untawad`:

```bash
sudo mkdir -p /var/www/untawad
sudo chown -R deploy:deploy /var/www/untawad
git clone git@github.com:OmDhangar/Grampanchayat-Untawad.git /var/www/untawad
cd /var/www/untawad/Backend
npm ci --omit=dev
```

---

## 3. Secured Local File Storage Setup

Private citizen documents (IDs, payment receipts, birth/death/marriage certificates) must NEVER live inside `public/`.

1. Create a private storage root outside the web directory:

```bash
sudo mkdir -p /var/www/untawad-storage/{unverified,verified,certificate,temp}
sudo chown -R deploy:deploy /var/www/untawad-storage
sudo chmod -R 750 /var/www/untawad-storage
```

2. (If migrating existing uploaded files from the repo's `Backend/public/uploads/`):

```bash
mv /var/www/untawad/Backend/public/uploads/unverified/* /var/www/untawad-storage/unverified/ 2>/dev/null || true
mv /var/www/untawad/Backend/public/uploads/verified/* /var/www/untawad-storage/verified/ 2>/dev/null || true
```

3. How file security works:
   - `express.static` only exposes `/uploads/gallery` and `/uploads/schemes` (public images).
   - Private files in `/var/www/untawad-storage` can **only** be accessed through `/api/files/access?key=...&expires=...&sig=...`.
   - Signed URLs are generated only after `verifyJWT` + applicant/admin authorization checks, and expire automatically (`FILE_SIGNED_URL_TTL=300` seconds) using HMAC-SHA256 (`FILE_SIGNING_SECRET`).

---

## 4. Production Environment Variables

Create `/var/www/untawad/Backend/.env` from `.env.example`:

```bash
cd /var/www/untawad/Backend
cp .env.example .env
chmod 600 .env
```

Generate strong secrets using OpenSSL:

```bash
openssl rand -hex 64   # Use for ACCESS_TOKEN_SECRET
openssl rand -hex 64   # Use for REFRESH_TOKEN_SECRET
openssl rand -hex 64   # Use for FILE_SIGNING_SECRET
```

Key `.env` values to verify:
- `NODE_ENV=production`
- `PORT=8000`
- `HOST=127.0.0.1` (binds only locally behind Nginx)
- `STORAGE_ROOT=/var/www/untawad-storage`
- `STORAGE_BASE_URL=https://api.grampanchayatuntawad.com`
- `FRONTEND_URL=https://grampanchayatuntawad.com`
- `CORS_ORIGIN=https://grampanchayatuntawad.com,https://www.grampanchayatuntawad.com,https://<your-vercel-app>.vercel.app`

---

## 5. Run Backend with PM2

```bash
cd /var/www/untawad/Backend
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup   # Copy & run the sudo command printed by PM2
pm2 status
curl http://127.0.0.1:8000/health
```

---

## 6. Configure Nginx + HTTPS (Let's Encrypt)

Point your API DNS `A` record (`api.grampanchayatuntawad.com`) to your VPS IPv4 address, then:

```bash
sudo cp /var/www/untawad/Backend/deploy/nginx-api.conf /etc/nginx/sites-available/untawad-api
sudo ln -s /etc/nginx/sites-available/untawad-api /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

# Issue free SSL certificate & auto-renew
sudo certbot --nginx -d api.grampanchayatuntawad.com
sudo certbot renew --dry-run
```

---

## 7. Connect Vercel Frontend

In your Vercel Project Settings -> **Environment Variables**:
- `VITE_API_BASE_URL=https://api.grampanchayatuntawad.com/api`

Redeploy Vercel so the frontend points to your HTTPS API domain. Because `NODE_ENV=production` sets `SameSite=None; Secure; HttpOnly` on the refresh cookie and Express has `trust proxy = 1`, cross-origin authentication between Vercel and your VPS works securely.

---

## 8. Updating the Backend from GitHub

Whenever you push updates to `main`:

```bash
cd /var/www/untawad
git pull origin main
cd Backend
npm ci --omit=dev
pm2 reload untawad-backend --env production
```
