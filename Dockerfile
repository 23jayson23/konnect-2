# =========================
# Stage 1: Build Angular
# =========================
FROM node:22.22.1-alpine AS build

WORKDIR /app

# Copy dependency manifests first (better Docker layer caching)
COPY package.json yarn.lock ./

# Install dependencies
# Note: --frozen-lockfile is omitted so yarn can install the correct
# platform-specific optional dependencies (e.g. @esbuild/linux-x64)
# that may not be in the lockfile generated on a different OS.
RUN yarn install

# Copy the full source
COPY . .

# ---------- Pre-build setup ----------

# 1. Write .env for webpack DefinePlugin
#    dotenv.config() in webpack.config.js reads ".env" — variable names must
#    match what DefinePlugin expects: BASE_URL, ENV, CLIENT_KEY
RUN echo "BASE_URL=ENDPOINT_PLACEHOLDER"   >  .env && \
    echo "ENV=ENV_TYPE_PLACEHOLDER"         >> .env && \
    echo "CLIENT_KEY=PROPERTY_PLACEHOLDER"  >> .env

# 2. Build Angular (outputs to /app/dist per angular.json outputPath)
#    The "prebuild" script in package.json automatically:
#      - Creates all missing env placeholder files (scripts/ensure-config.js)
#      - Generates _active.scss with ALL brands scoped by [data-brand] (scripts/generate-all-brands.js)
RUN yarn build --configuration dev

# =========================
# Stage 2: Nginx
# =========================
FROM nginx:alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config and entrypoint
COPY nginxconfig/default.conf /etc/nginx/conf.d/default.conf
COPY nginxconfig/entrypoint.sh /

# Copy the Angular build output (angular.json outputPath = "dist")
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["/entrypoint.sh"]
