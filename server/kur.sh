#!/usr/bin/env bash
# Kurabiye sunucusu kurulumu (Ubuntu/Debian VPS). Depo klasöründe: sudo bash server/kur.sh [alan-adi]
# Alan adın yoksa boş bırak: IP adresin için ücretsiz sslip.io adresi ve HTTPS otomatik ayarlanır.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "sudo ile çalıştır"; exit 1; }
KAYNAK="$(cd "$(dirname "$0")" && pwd)"; HEDEF=/opt/kurabiye-sunucu; PORT="${PORT:-8090}"
ALAN="${1:-}"; [ -n "$ALAN" ] || { IP="$(curl -fsS4 https://api.ipify.org)"; ALAN="kurabiye.${IP//./-}.sslip.io"; }
command -v curl >/dev/null || apt-get install -y curl
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)' 2>/dev/null; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash -; apt-get install -y nodejs; fi
id kurabiye >/dev/null 2>&1 || useradd --system --home "$HEDEF" --shell /usr/sbin/nologin kurabiye
mkdir -p "$HEDEF"; if [ -d "$HEDEF/veri" ]; then mkdir -p /var/backups/kurabiye; tar -C "$HEDEF" -czf "/var/backups/kurabiye/once-$(date +%Y%m%d-%H%M%S).tgz" .; fi
cp "$KAYNAK"/*.mjs "$KAYNAK"/package.json "$KAYNAK"/yonetim.html "$HEDEF"/; mkdir -p "$HEDEF/veri"; chown -R kurabiye:kurabiye "$HEDEF"; chmod 700 "$HEDEF/veri"
cat > /etc/systemd/system/kurabiye.service <<S
[Unit]
Description=Kurabiye oyun sunucusu
After=network-online.target
[Service]
User=kurabiye
WorkingDirectory=$HEDEF
Environment=PORT=$PORT NODE_ENV=production
ExecStart=$(command -v node) --disable-warning=ExperimentalWarning sunucu.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$HEDEF/veri
ProtectHome=true
PrivateTmp=true
[Install]
WantedBy=multi-user.target
S
systemctl daemon-reload; systemctl enable kurabiye >/dev/null 2>&1; systemctl restart kurabiye; sleep 3; curl -fsS "http://127.0.0.1:$PORT/saglik" >/dev/null && echo "Sunucu çalışıyor."
if command -v nginx >/dev/null && systemctl is-active --quiet nginx; then
  cat > /etc/nginx/sites-available/kurabiye <<S
server { listen 80; server_name $ALAN; client_max_body_size 1m; location / { proxy_pass http://127.0.0.1:$PORT; proxy_set_header X-Forwarded-For \$remote_addr; proxy_set_header X-Forwarded-Proto \$scheme; proxy_set_header Host \$host; } }
S
  ln -sf /etc/nginx/sites-available/kurabiye /etc/nginx/sites-enabled/kurabiye; nginx -t && systemctl reload nginx
  apt-get install -y certbot python3-certbot-nginx; certbot --nginx -d "$ALAN" --non-interactive --agree-tos --register-unsafely-without-email --redirect
elif ss -ltn | grep -qE ':(80|443) '; then echo "80/443 başka bir programda. Mevcut siteni bozmamak için dokunmadım: $ALAN adresini 127.0.0.1:$PORT portuna yönlendir."
else
  if ! command -v caddy >/dev/null; then apt-get install -y debian-keyring debian-archive-keyring apt-transport-https gnupg; curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg; curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list; apt-get update; apt-get install -y caddy; fi
  mkdir -p /etc/caddy/siteler; printf '%s {\n\treverse_proxy 127.0.0.1:%s\n}\n' "$ALAN" "$PORT" > /etc/caddy/siteler/kurabiye; grep -q 'siteler/' /etc/caddy/Caddyfile || printf '\nimport /etc/caddy/siteler/*\n' >> /etc/caddy/Caddyfile; systemctl reload caddy
fi
echo; echo "Oyun sunucusu : https://$ALAN"; echo "Yönetim       : https://$ALAN/yonetim"; [ -f "$HEDEF/veri/ILK-PAROLA.txt" ] && echo "İlk parola     : $(cat "$HEDEF/veri/ILK-PAROLA.txt")"
echo "Son adım: app/build.gradle içindeki OYUN_SUNUCUSU satırına https://$ALAN yaz ve APK'yı yeniden derle."
