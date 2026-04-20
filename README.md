# 🌐 Nginx — Web Server & Reverse Proxy

<div align="center">

[![Nginx](https://img.shields.io/badge/Nginx-1.24-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![SSL](https://img.shields.io/badge/SSL-Self--Signed-yellow?style=for-the-badge&logo=letsencrypt&logoColor=white)]()

**Production-style Nginx setup — reverse proxy, SSL termination, load balancing, and static file serving.**

</div>

---

## Architecture

```
Browser
   │
   ├── HTTP  :80  ──────────────▶ Nginx ──▶ 301 Redirect → HTTPS
   │
   └── HTTPS :443 ──────────────▶ Nginx
                                    │
                      /             ├──▶ Static HTML  (served from disk)
                      /app1         ├──▶ Node App 1 :3001  (reverse proxy)
                      /app2         ├──▶ Node App 2 :3002  (reverse proxy)
                      /api          └──▶ upstream pool  (round-robin LB)
```

---

## Nginx Concepts Covered

### 1. Reverse Proxy

Nginx sits between the client and the backend. The client never knows the backend's port or address:

```nginx
location /app1 {
    proxy_pass http://127.0.0.1:3001;

    proxy_set_header Host             $host;
    proxy_set_header X-Real-IP        $remote_addr;
    proxy_set_header X-Forwarded-For  $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

`proxy_set_header` forwards the real client IP to the backend — without it, the backend only sees Nginx's IP.

---

### 2. Load Balancing (upstream)

```nginx
upstream backend_pool {
    server 127.0.0.1:3001 weight=1;   # App 1
    server 127.0.0.1:3002 weight=1;   # App 2
}

location /api {
    proxy_pass http://backend_pool;   # round-robin by default
}
```

The default algorithm is **round-robin** — request 1 → App1, request 2 → App2, request 3 → App1...  
`weight` controls the traffic distribution ratio between servers.

---

### 3. SSL Termination

```nginx
server {
    listen 443 ssl;

    ssl_certificate     /etc/nginx/ssl/self-signed.crt;
    ssl_certificate_key /etc/nginx/ssl/self-signed.key;
    ssl_protocols       TLSv1.2 TLSv1.3;   # blocks older insecure versions
    ssl_session_cache   shared:SSL:10m;     # improves performance
}
```

**SSL Termination** means HTTPS only goes as far as Nginx. Nginx then communicates with the backend over plain HTTP internally. All encryption/decryption happens at the Nginx layer only.

| | Self-Signed | Let's Encrypt |
|--|------------|---------------|
| Browser warning | ✅ Yes | ❌ No |
| Domain required | ❌ No | ✅ Yes |
| Use case | Local / testing | Production |

---

### 4. HTTP → HTTPS Redirect

```nginx
# Server block 1 — catches all HTTP traffic
server {
    listen 80;
    return 301 https://$host$request_uri;   # 301 = permanent redirect
}

# Server block 2 — handles all HTTPS traffic
server {
    listen 443 ssl;
    # ... rest of config
}
```

---

### 5. Static File Serving

```nginx
location / {
    root  /home/ahmad/projects/nginx-project/static-site;
    index index.html;
    try_files $uri $uri/ =404;

    add_header Cache-Control "public, max-age=3600";
}
```

Nginx serves static files **directly from disk** with no backend involvement. This is significantly faster than serving static content through Node.js or Python.

---

### 6. Security Headers

```nginx
add_header X-Frame-Options           "SAMEORIGIN"    always;  # clickjacking protection
add_header X-Content-Type-Options    "nosniff"       always;  # MIME sniffing protection
add_header X-XSS-Protection          "1; mode=block" always;  # XSS filter
add_header Strict-Transport-Security "max-age=31536000" always; # force HTTPS
server_tokens off;   # hides Nginx version from response headers
```

---


## Setup

```bash
# 1. Install Nginx
sudo apt install nginx -y

# 2. Generate self-signed SSL certificate
sudo openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout /etc/nginx/ssl/self-signed.key \
  -out    /etc/nginx/ssl/self-signed.crt \
  -subj   "/CN=localhost"

# 3. Enable site config
sudo ln -s /etc/nginx/sites-available/linksnap.conf \
           /etc/nginx/sites-enabled/linksnap.conf

# 4. Test syntax and reload
sudo nginx -t && sudo systemctl reload nginx
```

---

## Useful Commands

```bash
sudo nginx -t                      # validate config syntax (always run before reload)
sudo systemctl reload nginx        # apply config changes with zero downtime
sudo systemctl restart nginx       # full restart

sudo tail -f /var/log/nginx/linksnap_access.log   # live request logs
sudo tail -f /var/log/nginx/linksnap_error.log    # error logs

curl http://localhost/nginx-status                 # active connections stats
```

---

## Project Structure

```
nginx-project/
├── app1/
│   └── index.js                    # Node.js backend — port 3001
├── app2/
│   └── index.js                    # Node.js backend — port 3002
├── static-site/
│   └── index.html                  # Served directly by Nginx
└── nginx/
    ├── nginx.conf                  # Main Nginx config
    └── sites-available/
        └── linksnap.conf           # ⭐ Reverse proxy + SSL + LB config
```

---

## DevOps Concepts Summary

| Concept | Implementation |
|---------|----------------|
| Reverse proxy | `/app1` → `:3001`, `/app2` → `:3002` |
| Load balancing | `upstream backend_pool` — round-robin |
| SSL termination | Self-signed cert, TLSv1.2 / TLSv1.3 only |
| HTTP → HTTPS redirect | `return 301 https://...` |
| Static file serving | `root` directive — no backend required |
| Security headers | HSTS, X-Frame-Options, XSS protection |
| Zero-downtime reload | `systemctl reload` vs `restart` |

---

## Author

**[Khalil Ahmad]** — [GitHub](https://github.com/KhalilAhmadPK) · [LinkedIn](https://linkedin.com/in/)

---
