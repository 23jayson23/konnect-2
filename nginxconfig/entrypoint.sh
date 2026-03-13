#!/bin/sh

ROOT_DIR=/usr/share/nginx/html

echo "Replacing environment variables..."

for file in $ROOT_DIR/*.js;
do
    echo "Processing: $file"
    sed -i "s|ENDPOINT_PLACEHOLDER|${ENDPOINT}|g" $file
    sed -i "s|ENV_TYPE_PLACEHOLDER|${ENV_TYPE}|g" $file
    sed -i "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g" $file
    sed -i "s|VERSION_PLACEHOLDER|${VERSION}|g" $file
    sed -i "s|IS_KD_BOOLEAN_PLACEHOLDER|${IS_KD_BOOLEAN}|g" $file
    sed -i "s|ENCRYPTION_ID_PLACEHOLDER|${ENCRYPTION_ID}|g" $file
    sed -i "s|ENCRYPTION_SECRET_PLACEHOLDER|${ENCRYPTION_SECRET}|g" $file
    sed -i "s|API_KEY_PLACEHOLDER|${API_KEY}|g" $file  
done

echo "Replacing Finishing. Starting nginx..."

nginx -g "daemon off;"
