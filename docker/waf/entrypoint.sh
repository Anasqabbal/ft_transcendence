#!/bin/sh

echo "WAF Entrypoint Container starting up..."

# Check if SSL certs already exist and are not empty
if [ -s /etc/nginx/ssl/nginx.crt ] && [ -s /etc/nginx/ssl/nginx.key ]; then
  echo "Certificates already exist. Skipping Vault fetch."
  echo "Setting correct permissions for certificates..."
  chmod 600 /etc/nginx/ssl/nginx.key
  chmod 644 /etc/nginx/ssl/nginx.crt
  
  echo "Starting Nginx..."
  exec /docker-entrypoint.sh nginx -g 'daemon off;'
fi

# Vault token and address for WAF to access secrets
VAULT_ADDR="http://vault:8200"
VAULT_TOKEN="root_token" # In dev, using the root token for simplicity

echo "Waiting for Vault and SSL secrets..."
# Loop until Vault is ready and secrets are accessible
MAX_RETRIES=150
RETRY_COUNT=0
while true; do
  # We use || echo "000" to catch network errors like Connection Refused safely
  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -f --header "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/waf-ssl" 2>/dev/null || echo "000")
  if [ "$HTTP_STATUS" = "200" ]; then
    echo "Successfully connected to Vault and SSL secret found."
    break
  fi
  
  RETRY_COUNT=$((RETRY_COUNT + 1))
  if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
    echo "ERROR: Vault not available after $((MAX_RETRIES*2)) seconds. Last HTTP Status: $HTTP_STATUS"
    exit 1
  fi
  echo "Waiting for Vault... (attempt $RETRY_COUNT/$MAX_RETRIES, HTTP status: $HTTP_STATUS)"
  sleep 2
done

echo "Fetching SSL certificates from Vault..."
# Make an API call to Vault to retrieve the JSON containing certificates
curl -s \
  --header "X-Vault-Token: $VAULT_TOKEN" \
  "$VAULT_ADDR/v1/secret/data/waf-ssl" > /tmp/vault-response.json

# Validate the response before writing certificates
if ! jq -e '.data.data.cert' /tmp/vault-response.json > /dev/null 2>&1; then
  echo "ERROR: Failed to extract SSL certificate from Vault response"
  cat /tmp/vault-response.json
  exit 1
fi

if ! jq -e '.data.data.key' /tmp/vault-response.json > /dev/null 2>&1; then
  echo "ERROR: Failed to extract SSL key from Vault response"
  exit 1
fi

# Parse the JSON and write to nginx's SSL directory
mkdir -p /etc/nginx/ssl
jq -r '.data.data.cert' /tmp/vault-response.json > /etc/nginx/ssl/nginx.crt
jq -r '.data.data.key' /tmp/vault-response.json > /etc/nginx/ssl/nginx.key

# Verify files were written successfully
if [ ! -s /etc/nginx/ssl/nginx.crt ] || [ ! -s /etc/nginx/ssl/nginx.key ]; then
  echo "ERROR: SSL certificate or key file is empty after write"
  exit 1
fi

# Clean up vault response
rm -f /tmp/vault-response.json

echo "Setting correct permissions for certificates..."
chown -R 101:101 /etc/nginx/ssl
chmod 600 /etc/nginx/ssl/nginx.key
chmod 644 /etc/nginx/ssl/nginx.crt

echo "Starting Nginx..."
# Run the original command of the modsecurity-crs image (this starts Nginx)
exec /docker-entrypoint.sh nginx -g 'daemon off;'
