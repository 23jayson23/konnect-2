#!/bin/sh

ROOT_DIR=/usr/share/nginx/html

echo "Replacing environment variables..."

# Replace placeholders in compiled JS bundles
# (env.json values are inlined into JS at build time via static TS import)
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

# Replace placeholders in index.html (sets data-brand attribute for CSS theming)
if [ -f "$ROOT_DIR/index.html" ]; then
    echo "Processing: $ROOT_DIR/index.html"
    sed -i "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g" $ROOT_DIR/index.html
fi

# Also replace in the static env.json asset (in case it's fetched via HTTP)
if [ -f "$ROOT_DIR/assets/config/env.json" ]; then
    echo "Processing: $ROOT_DIR/assets/config/env.json"
    sed -i "s|ENDPOINT_PLACEHOLDER|${ENDPOINT}|g"            $ROOT_DIR/assets/config/env.json
    sed -i "s|ENV_TYPE_PLACEHOLDER|${ENV_TYPE}|g"            $ROOT_DIR/assets/config/env.json
    sed -i "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g"            $ROOT_DIR/assets/config/env.json
    sed -i "s|VERSION_PLACEHOLDER|${VERSION}|g"              $ROOT_DIR/assets/config/env.json
    sed -i "s|IS_KD_BOOLEAN_PLACEHOLDER|${IS_KD_BOOLEAN}|g"  $ROOT_DIR/assets/config/env.json
    sed -i "s|ENCRYPTION_ID_PLACEHOLDER|${ENCRYPTION_ID}|g"  $ROOT_DIR/assets/config/env.json
    sed -i "s|ENCRYPTION_SECRET_PLACEHOLDER|${ENCRYPTION_SECRET}|g" $ROOT_DIR/assets/config/env.json
    sed -i "s|API_KEY_PLACEHOLDER|${API_KEY}|g"              $ROOT_DIR/assets/config/env.json
fi

# Copy the selected brand's images into the standard assets/images/ location.
# All brands are shipped at dist/assets/branding/<brand>/images/.
# CSS references like --logo: url('../../assets/images/logo/logo.png') expect
# the active brand's images at /assets/images/.
BRAND_IMG_DIR=$ROOT_DIR/assets/branding/${PROPERTY}/images
if [ -d "$BRAND_IMG_DIR" ]; then
    echo "Copying brand images from: $BRAND_IMG_DIR"
    cp -r $BRAND_IMG_DIR/* $ROOT_DIR/assets/images/ 2>/dev/null || true
    # Copy favicon to root
    if [ -f "$BRAND_IMG_DIR/favicon.png" ]; then
        cp $BRAND_IMG_DIR/favicon.png $ROOT_DIR/favicon.png
    fi
else
    echo "⚠️  No brand images found at $BRAND_IMG_DIR"
fi

echo "Replacement finished. Starting nginx..."

nginx -g "daemon off;"
