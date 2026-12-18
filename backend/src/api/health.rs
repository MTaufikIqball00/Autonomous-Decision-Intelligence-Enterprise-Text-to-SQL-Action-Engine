use axum::{extract::State, Json};
use serde::Serialize;

use crate::{error::AppError, state::AppState};

#[derive(Serialize)]
pub struct HealthResponse {
    pub status: &'static str,
    pub service: &'static str,
    pub version: &'static str,
    pub app_database: &'static str,
    pub backend_port: u16,
    pub uptime_secs: u64,
    pub cached_analytics_pools: usize,
}

pub async fn health_check(State(state): State<AppState>) -> Result<Json<HealthResponse>, AppError> {
    sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.app_pool)
        .await
        .map_err(|e| AppError::DatabaseError(e.to_string()))?;

    let cached_analytics_pools = state.analytics_pools.read().await.len();

    Ok(Json(HealthResponse {
        status: "ok",
        service: "data-to-action-backend",
        version: env!("CARGO_PKG_VERSION"),
        app_database: "connected",
        backend_port: state.config.backend_port,
        uptime_secs: state.uptime_secs(),
        cached_analytics_pools,
    }))
}
