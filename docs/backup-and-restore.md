# Backup & Restore Runbook — Madhuram Media

## Strategy
- **Daily Database Backup**: Automated `pg_dump` (custom format, compressed) against Supabase **Direct Connection** (`DATABASE_DIRECT_URI`, port `5432`) via `.github/workflows/backup.yml`, encrypted/stored separately from Supabase (e.g., separate AWS S3 / Backblaze B2 / Cloudflare R2 backup bucket).
- **Daily Media Backup**: Separate S3-compatible bucket sync (`aws s3 sync`) copying both `media/` (images) and `audio/` (MP3s) out of Supabase Storage into an independent backup bucket.
- **Retention**: 30 daily snapshots + 12 monthly snapshots.

## Required GitHub Repository Secrets
- `DATABASE_DIRECT_URI`
- `SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_BUCKET`, `SUPABASE_S3_ACCESS_KEY_ID`, `SUPABASE_S3_SECRET_ACCESS_KEY`
- `BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY`, `BACKUP_S3_REGION`

## Restore Drill (Run Quarterly & Record Date)

### 1. Restore Postgres to a fresh staging database
```bash
# Download latest dump
aws s3 cp s3://$BACKUP_S3_BUCKET/db/madhuram-YYYY-MM-DD.dump ./restore.dump \
  --endpoint-url $BACKUP_S3_ENDPOINT

# Restore into clean database
pg_restore --clean --if-exists --no-owner --dbname="$STAGING_DATABASE_DIRECT_URI" ./restore.dump

# Re-verify pg_trgm extension and views helper
psql "$STAGING_DATABASE_DIRECT_URI" -f src/migrations/sql/001_pg_trgm_and_views.sql
```

### 2. Restore Media & Audio files
```bash
aws s3 sync s3://$BACKUP_S3_BUCKET/storage/ s3://$STAGING_S3_BUCKET/ \
  --endpoint-url $BACKUP_S3_ENDPOINT
```

### 3. Smoke-test restored staging app
1. Start the app pointing to `STAGING_DATABASE_URI` and `STAGING_S3_*`.
2. Check `/api/health` returns `200 OK`.
3. Confirm Home, Category, Article, Search (`pg_trgm`), and an audio MP3 play correctly.
4. Record restore duration (RTO) and latest article timestamp (RPO) in your ops log.
