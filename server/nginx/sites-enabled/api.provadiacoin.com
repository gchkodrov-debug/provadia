# PROVADIA town host — API door.
# Serves as default_server today (reachable by IP) and as
# api.provadiacoin.com the moment the founder adds the DNS A record.
server {
    server_name api.provadiacoin.com _;

    access_log /var/log/nginx/api.access.log;
    error_log /var/log/nginx/api.error.log;

    # Solnik — the Keeper's seat: GET /health, POST /chat, GET /
    include /etc/nginx/provadia-v12-api-locations.conf;
    location / {
        proxy_pass http://127.0.0.1:8730;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 40s;
        client_max_body_size 16k;
    }

    # Members — the Bricklayer registry's front door (prefix stripped)
    location /members/ {
        proxy_pass http://127.0.0.1:8731/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 16k;
    }

    listen 443 ssl; # managed by Certbot
    listen [::]:443 ssl ipv6only=on; # managed by Certbot
    ssl_certificate /etc/letsencrypt/live/api.provadiacoin.com/fullchain.pem; # managed by Certbot
    ssl_certificate_key /etc/letsencrypt/live/api.provadiacoin.com/privkey.pem; # managed by Certbot
    include /etc/letsencrypt/options-ssl-nginx.conf; # managed by Certbot
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem; # managed by Certbot

}

server {
    if ($host = api.provadiacoin.com) {
        return 301 https://$host$request_uri;
    } # managed by Certbot


    listen 80 default_server;
    listen [::]:80 default_server;
    server_name api.provadiacoin.com _;
    return 404; # managed by Certbot


}