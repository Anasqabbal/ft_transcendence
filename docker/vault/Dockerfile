FROM hashicorp/vault:1.15

RUN apk add --no-cache jq curl openssl

WORKDIR /vault-init
COPY init-vault.sh .
RUN chmod +x init-vault.sh

