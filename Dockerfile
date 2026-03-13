# =========================
# Stage 1: Build Angular
# =========================
FROM node:20.19.0-alpine AS build

# Workdir
WORKDIR /app

# Copia apenas arquivos necessários para instalar dependências
# Copy necessary files to install dependencies
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy the code
COPY . .

# Build
RUN echo "ENDPOINT=ENDPOINT_PLACEHOLDER" > .env.dev && \
    echo "ENV_TYPE=ENV_TYPE_PLACEHOLDER" >> .env.dev && \
    echo "PROPERTY=PROPERTY_PLACEHOLDER" >> .env.dev && \
    echo "VERSION=VERSION_PLACEHOLDER" >> .env.dev && \
    echo "IS_KD_BOOLEAN=IS_KD_BOOLEAN_PLACEHOLDER" >> .env.dev && \
    echo "ENCRYPTION_ID=ENCRYPTION_ID_PLACEHOLDER" >> .env.dev && \
    echo "ENCRYPTION_SECRET=ENCRYPTION_SECRET_PLACEHOLDER" >> .env.dev && \
    echo "API_KEY=API_KEY_PLACEHOLDER" >> .env.dev
RUN yarn build --configuration dev

# =========================
# Stage 2: Nginx
# =========================
FROM nginx:alpine

# Remove config nginx default.conf
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom config
COPY nginxconfig/default.conf /etc/nginx/conf.d/default.conf
COPY nginxconfig/entrypoint.sh /

# Copy the angular build to the nginx html folder
COPY --from=build /app/www /usr/share/nginx/html

# Expose port
EXPOSE 80

# CMD
CMD ["/entrypoint.sh"]
