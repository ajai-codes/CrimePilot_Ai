# API Reference

Base URL (dev): `http://localhost:8000`

| Method | Path | Description |
|---|---|---|
| GET | `/crimes` | List crime records. Query params: `crime_type`, `area`, `status`, `limit`. |
| GET | `/crimes/{id}` | Get a single crime record. |
| GET | `/analytics` | Aggregate counts by month, crime type, and area. |
| GET | `/analytics/heatmap` | Lat/lng + crime_type points for the map. |
| POST | `/chat` | Body: `{ "question": "..." }`. Returns generated SQL, row count, and a Gemini-written summary. |
| POST | `/predict` | Body: `{ "area", "day_of_week", "month", "horizon_days" }`. Returns predicted incident count + risk level. |
| GET | `/patrol-recommendation/{area}` | Query param `predicted_count`. Returns officer count + priority. |
| POST | `/report?area=Whitefield` | Returns a generated PDF report (binary). |

All routes return JSON except `/report`, which returns `application/pdf`.

## Environment variables (backend)

- `DATABASE_URL` — PostgreSQL connection string.
- `GEMINI_API_KEY` — API key for Gemini (used by `/chat` and pattern discovery).
