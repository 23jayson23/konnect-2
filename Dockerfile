# syntax=docker/dockerfile:experimental
FROM 964755588700.dkr.ecr.us-west-2.amazonaws.com/markertrax/ecosystem/node-base:14

MAINTAINER Sean Tobin <seantobin@gmail.com>

EXPOSE 80

RUN --mount=type=cache,target=/var/cache/apt --mount=type=cache,target=/var/lib/apt \
    apt-get update \
    && apt-get install -y vim curl nginx-extras gettext-base \
    && rm -rf /tmp/* /var/tmp/* /etc/nginx/sites-enabled/default

COPY docker/web.conf /etc/nginx/sites-enabled/

WORKDIR /opt/operator-dashboard

COPY package.json /opt/operator-dashboard/

RUN npm install --unsafe-perm

COPY . /opt/operator-dashboard

#see .neutrinorc.js; src/components/configuration/Configuration.jsx
ENV BASEURL=/ \
    BASEURL_ORIG=http://mtx-ldg-ledger:80/ \
    BASE_URL=/ \
    endPoint=http://mtx-ldg-ledger:80/Ledger/ \
    apiKey=_XXXX_API_KEY_YYYY_ \
    propertyId=1 \
    production="false" \
    authenticated="false" \
    hmr="false" \
    ENCRYPTION_ID=__XX_ENCRYPTION_ID_XX__ \
    ENCRYPTION_SECRET=__XX_ENCRYPTION_SECRET_XX__ \
    API_KEY=__0000_API_KEY_9999__ \
    CLIENT_KEY=__DUMMY_CLIENT_KEY__ \
    ENV=__DUMMY_ENV__ \
    BASE_URL=__DUMMY_BASE_URL__ \
    ENDPOINT=__DUMMY_ENDPOINT__ \
    GOOGLEAPI=__DUMMY_GOOGLEAPI__ \
    TITLE=__DUMMY_TITLE__

ARG BUILD_BRANDING=markertrax

RUN CLIENT_KEY=$BUILD_BRANDING yarn kod $BUILD_BRANDING build docker

ARG BUILD_SHA=undefined

RUN mkdir -p /opt/build; \
    echo -n $BUILD_SHA > BUILD_SHA; \
    date -R > BUILD_DATE;

SHELL ["/bin/bash", "-c"]
RUN echo $BUILD_BRANDING; \
    cp -r /opt/operator-dashboard/src/branding/$BUILD_BRANDING/config/* /opt/operator-dashboard/src/assets/config/ ; \
    cp -r /opt/operator-dashboard/src/branding/$BUILD_BRANDING/images/* /opt/operator-dashboard/src/assets/images/ ; \
    cp -r /opt/operator-dashboard/src/branding/$BUILD_BRANDING/images/favicon.png /opt/operator-dashboard/src/favicon.png ; \
    envsubst '$ENV' < /opt/operator-dashboard/src/assets/config/env.json.tpl > /opt/operator-dashboard/src/assets/config/env.prod.json ; \
    CLIENT_KEY=$BUILD_BRANDING npm run build

CMD sed -E "s/(set \\$.*)\:([0-9]+);/\\1$LOCAL_DNS_SUFFIX:\\2;/g" -i /etc/nginx/sites-enabled/web.conf ; \
    envsubst '$ENV $endPoint $apiKey $propertyId $ENCRYPTION_ID $ENCRYPTION_SECRET $API_KEY' < /opt/operator-dashboard/src/assets/config/env.json.tpl > /opt/operator-dashboard/dist/assets/config/env.json ; \
    if [ "$BASEURL" != "$BASEURL_ORIG" ]; then \
      find /opt/operator-dashboard/dist -type f -exec sed -i "s#$BASEURL_ORIG#$BASEURL#g" {} +; \
    fi ; \
    nginx -g "daemon off;" ; \
    tail -f /dev/null
