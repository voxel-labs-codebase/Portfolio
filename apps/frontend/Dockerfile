# Build context is the monorepo root
FROM node:20-alpine

WORKDIR /app

# Install openssl for Prisma
RUN apk add --no-cache openssl

# Copy root workspace manifests
COPY package*.json ./
COPY packages/ ./packages/

# Copy the frontend app manifests AND prisma schema
# (needed before npm install because postinstall runs prisma generate)
COPY apps/frontend/package*.json ./apps/frontend/
COPY apps/frontend/prisma/ ./apps/frontend/prisma/

# Install all workspace dependencies from root
RUN npm install --workspace=apps/frontend

# Copy the rest of the frontend source
COPY apps/frontend/ ./apps/frontend/

WORKDIR /app/apps/frontend

# Build Next.js app
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
