server {
    server_name brain.provadiacoin.com;
    location /army-mcp/s/<REDACTED_PATH_SECRET>/ { proxy_pass http://127.0.0.1:8760/; proxy_http_version 1.1; proxy_set_header Host $host; proxy_set_header Authorization "Bearer <REDACTED>"; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_read_timeout 300s; access_log off; }
    location /army-mcp/g/<REDACTED_PATH_SECRET>/ { proxy_pass http://127.0.0.1:8760/; proxy_http_version 1.1; proxy_set_header Host $host; proxy_set_header Authorization "Bearer <REDACTED>"; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_read_timeout 300s; access_log off; }
    location /army-mcp/ { proxy_pass http://127.0.0.1:8760/; proxy_http_version 1.1; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_read_timeout 300s; }
    location /<REDACTED_PATH_SECRET>/ { alias /var/www/ha-e01-retest/; access_log off; }
    location /ha-e01-retest-k7x2/ { alias /var/www/ha-e01-retest/; access_log off; }
    location / { proxy_pass http://127.0.0.1:8750; proxy_http_version 1.1; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade"; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_read_timeout 300s; }

    listen 443 ssl; # managed by Certbot
    listen [::]:443 ssl; # managed by Certbot
    ssl_certificate /etc/letsencrypt/live/brain.provadiacoin.com/fullchain.pem; # managed by Certbot
    ssl_certificate_key /etc/letsencrypt/live/brain.provadiacoin.com/privkey.pem; # managed by Certbot
    include /etc/letsencrypt/options-ssl-nginx.conf; # managed by Certbot
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem; # managed by Certbot

}
server {
    if ($host = brain.provadiacoin.com) {
        return 301 https://$host$request_uri;
    } # managed by Certbot


    listen 80;
    listen [::]:80;
    server_name brain.provadiacoin.com;
    return 404; # managed by Certbot


}