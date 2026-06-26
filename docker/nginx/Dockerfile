# nginx Reverse Proxy for ft_transcendence
FROM nginx:latest

# Install OpenSSL
RUN apt update && apt install -y openssl && rm -rf /var/lib/apt/lists/*

# Remove default configuration
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Create directory for SSL certificates
RUN mkdir -p /etc/nginx/certs

# Generate self-signed SSL certificate
RUN openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/certs/localhost.key \
    -out /etc/nginx/certs/localhost.crt \
    -subj "/C=MA/ST=State/L=City/O=42/OU=ft_transcendence/CN=localhost"

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
