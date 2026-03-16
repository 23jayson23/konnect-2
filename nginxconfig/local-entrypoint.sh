#!/bin/bash
#
# Local version of nginxconfig/entrypoint.sh
# Applies placeholder replacements to the dist/ folder on macOS.
#
# Usage:
#   ./local-entrypoint.sh
#
# It operates on a COPY of dist/ (dist-local/) so you can re-run safely.
# Serve the result with:  npx http-server dist-local -p 8080
#

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# ─── Ellis42 / QA environment variables ────────────────────────────────
# These mirror what Docker would inject via -e flags at `docker run` time.
export ENDPOINT="https://qa-konnect-kontrol-ellis42.koinpayments.com/kontrol"
export ENV_TYPE="qa"
export PROPERTY="ellis42"
export VERSION="KOD 2.1"
export IS_KD_BOOLEAN="false"
export ENCRYPTION_ID=""
export ENCRYPTION_SECRET=""
export API_KEY=""

# ─── Work on a copy so the original dist stays pristine ────────────────
SRC_DIR="$PROJECT_DIR/dist"
ROOT_DIR="$PROJECT_DIR/dist-local"

if [ ! -d "$SRC_DIR" ]; then
    echo "❌  No dist/ folder found. Run 'yarn build' first."
    exit 1
fi

echo "Copying dist/ → dist-local/ ..."
rm -rf "$ROOT_DIR"
cp -r "$SRC_DIR" "$ROOT_DIR"

echo "Replacing environment variables..."

# ─── Replace placeholders in compiled JS bundles ───────────────────────
for file in "$ROOT_DIR"/*.js; do
    echo "Processing: $file"
    # macOS sed requires '' after -i for in-place with no backup
    sed -i '' "s|ENDPOINT_PLACEHOLDER|${ENDPOINT}|g" "$file"
    sed -i '' "s|ENV_TYPE_PLACEHOLDER|${ENV_TYPE}|g" "$file"
    sed -i '' "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g" "$file"
    sed -i '' "s|VERSION_PLACEHOLDER|${VERSION}|g" "$file"
    sed -i '' "s|IS_KD_BOOLEAN_PLACEHOLDER|${IS_KD_BOOLEAN}|g" "$file"
    sed -i '' "s|ENCRYPTION_ID_PLACEHOLDER|${ENCRYPTION_ID}|g" "$file"
    sed -i '' "s|ENCRYPTION_SECRET_PLACEHOLDER|${ENCRYPTION_SECRET}|g" "$file"
    sed -i '' "s|API_KEY_PLACEHOLDER|${API_KEY}|g" "$file"
done

# ─── Replace placeholders in index.html ────────────────────────────────
if [ -f "$ROOT_DIR/index.html" ]; then
    echo "Processing: $ROOT_DIR/index.html"
    sed -i '' "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g" "$ROOT_DIR/index.html"
fi

# ─── Replace placeholders in env.json ──────────────────────────────────
if [ -f "$ROOT_DIR/assets/config/env.json" ]; then
    echo "Processing: $ROOT_DIR/assets/config/env.json"
    sed -i '' "s|ENDPOINT_PLACEHOLDER|${ENDPOINT}|g"            "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|ENV_TYPE_PLACEHOLDER|${ENV_TYPE}|g"            "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|PROPERTY_PLACEHOLDER|${PROPERTY}|g"            "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|VERSION_PLACEHOLDER|${VERSION}|g"              "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|IS_KD_BOOLEAN_PLACEHOLDER|${IS_KD_BOOLEAN}|g"  "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|ENCRYPTION_ID_PLACEHOLDER|${ENCRYPTION_ID}|g"  "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|ENCRYPTION_SECRET_PLACEHOLDER|${ENCRYPTION_SECRET}|g" "$ROOT_DIR/assets/config/env.json"
    sed -i '' "s|API_KEY_PLACEHOLDER|${API_KEY}|g"              "$ROOT_DIR/assets/config/env.json"
fi

# ─── Copy brand images into the standard assets/images/ location ───────
BRAND_IMG_DIR="$ROOT_DIR/assets/branding/${PROPERTY}/images"
if [ -d "$BRAND_IMG_DIR" ]; then
    echo "Copying brand images from: $BRAND_IMG_DIR"
    cp -r "$BRAND_IMG_DIR"/* "$ROOT_DIR/assets/images/" 2>/dev/null || true
    if [ -f "$BRAND_IMG_DIR/favicon.png" ]; then
        cp "$BRAND_IMG_DIR/favicon.png" "$ROOT_DIR/favicon.png"
    fi
else
    echo "⚠️  No brand images found at $BRAND_IMG_DIR"
fi

echo ""
echo "✅  Replacement finished! Output is in dist-local/"
echo ""
echo "To serve locally, run:"
echo "  npx http-server dist-local -p 8080 -c-1"
echo ""
echo "Then open: http://localhost:8080"

