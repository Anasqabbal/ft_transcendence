FROM owasp/modsecurity-crs:nginx-alpine


USER root

RUN apk add --no-cache curl jq

RUN mkdir -p /etc/nginx/ssl


COPY default.conf /etc/nginx/templates/conf.d/default.conf.template

COPY custom-rules.conf /etc/modsecurity.d/owasp-crs/rules/REQUEST-900-EXCLUSION-RULES-BEFORE-CRS.conf


COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh


RUN chown -R 101:101 /etc/nginx/ssl


USER 101

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]