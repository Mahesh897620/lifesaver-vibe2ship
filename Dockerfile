# ---- Stage 1: build the frontend ----
FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: backend runtime, serving the built frontend ----
FROM node:20-slim AS runtime
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/ ./
# Copy the built frontend assets into ./public, served as static files
COPY --from=frontend-build /app/frontend/dist ./public

ENV NODE_ENV=production
# Cloud Run sets PORT automatically; default to 8080 for local runs
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
