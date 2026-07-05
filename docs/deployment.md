# Deployment

## Decision: GCP Cloud Run + Cloud SQL (Postgres)

Postgres from day one. No SQLite. Drizzle ORM with `node-postgres` adapter — swap the connection string for any Postgres host.

### Stack

| Layer | Service | Notes |
|---|---|---|
| App | Cloud Run | Containerized Nuxt, scales to zero |
| Database | Cloud SQL (Postgres 16) | `DATABASE_URL` env var |
| Assets | Cloud Storage → Cloudflare R2 | Migrate to R2 at scale (no egress fees) |
| Secrets | Secret Manager | All env vars |
| Registry | Artifact Registry | Docker images |

### Local development

Requires a running Postgres. Easiest options:

```bash
# Docker (simplest, no account needed)
docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres

# Or use Neon free tier (cloud, no local setup)
# DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/tablespaces
```

Set in `.env`:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tablespaces
NUXT_SESSION_PASSWORD=<32+ char random string>
SEED_SECRET=<random string for first admin creation>
```

### First run: create admin user

```bash
curl -X POST http://localhost:3000/api/auth/seed-admin \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"strong-password","name":"Francois","secret":"your-SEED_SECRET"}'
```

This endpoint disables itself after the first user is created.

### Deploy

```bash
gcloud run deploy tablespaces \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-secrets="DATABASE_URL=tablespaces-db-url:latest,NUXT_SESSION_PASSWORD=session-key:latest,SEED_SECRET=seed-secret:latest"
```

### Nuxt config for production

```ts
nitro: { preset: 'node-server' }
```

### Cost estimate (Phase 1)

- Cloud Run: ~$0 (free tier, low traffic)
- Cloud SQL db-f1-micro: ~$7/month
- Cloud Storage: ~$0.02/GB

---

*Decision: 2026-05-27. GCP + Postgres from day one — no SQLite.*
