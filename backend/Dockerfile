# Multi-stage build for DATA-TO-ACTION Rust Axum Backend
FROM rust:1.85-slim-bookworm AS builder

WORKDIR /workspace
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config libssl-dev ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY sql ./sql
COPY backend ./backend

WORKDIR /workspace/backend
RUN cargo build --release --bin dta_backend

FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -m -u 10001 dta

WORKDIR /app
COPY --from=builder /workspace/backend/target/release/dta_backend /usr/local/bin/dta_backend

ENV DTA_BACKEND_HOST=0.0.0.0
ENV DTA_BACKEND_PORT=8420
EXPOSE 8420

USER dta
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -fsS http://127.0.0.1:${PORT:-8420}/api/v1/health || exit 1

CMD ["dta_backend"]
