# Backup Strategy

## Overview

SupportFlix uses a PostgreSQL database running locally (`postgresql://root:secret@localhost:5432/supportflix`). This document covers backup and restore procedures, scheduling, and disaster recovery.

## Backup Scope

| Data | Backup Method | Frequency | Retention |
|---|---|---|---|
| Full database (schema + data) | `pg_dump` | Daily | 7 days |
| Schema only (DDL) | Migration files (`supabase/migrations/*.sql`) | Per change | Indefinite (git) |

## Dump Commands

### Full database dump (custom format)

```bash
pg_dump \
  --host=localhost \
  --port=5432 \
  --username=root \
  --dbname=supportflix \
  --format=custom \
  --file=backups/supportflix_$(date +%F).dump
```

### Full database dump (plain SQL)

```bash
pg_dump \
  --host=localhost \
  --port=5432 \
  --username=root \
  --dbname=supportflix \
  --file=backups/supportflix_$(date +%F).sql
```

### Schema-only dump (for reference / CI)

```bash
pg_dump \
  --host=localhost \
  --port=5432 \
  --username=root \
  --dbname=supportflix \
  --schema-only \
  --file=backups/supportflix_schema_$(date +%F).sql
```

## Restore Commands

### Custom format

```bash
pg_restore \
  --host=localhost \
  --port=5432 \
  --username=root \
  --dbname=supportflix \
  --clean \
  --if-exists \
  backups/supportflix_2026-07-17.dump
```

### Plain SQL

```bash
psql \
  --host=localhost \
  --port=5432 \
  --username=root \
  --dbname=supportflix \
  -f backups/supportflix_2026-07-17.sql
```

## Automation

### Manual script

Save as `scripts/backup.sh`:

```bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR="backups"
DB_NAME="supportflix"
DB_USER="root"
DB_HOST="localhost"
TIMESTAMP=$(date +%F_%H%M%S)
FILENAME="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.dump"

mkdir -p "$BACKUP_DIR"

pg_dump \
  --host="$DB_HOST" \
  --port=5432 \
  --username="$DB_USER" \
  --dbname="$DB_NAME" \
  --format=custom \
  --file="$FILENAME"

echo "Backup written to $FILENAME"

# Rotate: keep only the last 7 dumps
ls -t "$BACKUP_DIR"/*.dump 2>/dev/null | tail -n +8 | xargs -r rm
echo "Old backups cleaned (kept last 7)"
```

### cron schedule (daily at 2:00 AM)

```cron
0 2 * * * cd /path/to/supportflix && ./scripts/backup.sh >> logs/backup.log 2>&1
```

### macOS launchd schedule (alternative to cron)

Save as `~/Library/LaunchAgents/com.supportflix.backup.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.supportflix.backup</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>/path/to/supportflix/scripts/backup.sh</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>2</integer>
    <key>Minute</key>
    <integer>0</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>/path/to/supportflix/logs/backup.log</string>
  <key>StandardErrorPath</key>
  <string>/path/to/supportflix/logs/backup.log</string>
</dict>
</plist>
```

```bash
launchctl load ~/Library/LaunchAgents/com.supportflix.backup.plist
```

## Disaster Recovery

### Scenario: Database corruption

1. Stop the API server
2. Drop and recreate the database:
   ```bash
   dropdb --if-exists --username=root supportflix
   createdb --username=root supportflix
   ```
3. Restore from the most recent dump:
   ```bash
   pg_restore --username=root --dbname=supportflix --clean backups/supportflix_latest.dump
   ```
4. Start the API server and verify health:
   ```bash
   curl http://localhost:3000/api/health/db
   ```

### Scenario: Schema migration failure

1. Identify the broken migration from error logs
2. Restore from the dump taken before the migration
3. Fix the migration script and re-apply

### Scenario: Accidental data deletion

1. Restore the affected table from the most recent dump:
   ```bash
   pg_restore \
     --username=root \
     --dbname=supportflix \
     --data-only \
     --table=customers \
     backups/supportflix_2026-07-17.dump
   ```
2. Verify the restored rows match expectations

## Best Practices

- **Backups are not a substitute for migrations.** Schema changes should always go through `supabase/migrations/*.sql` and be version-controlled.
- **Test restores periodically.** A backup you cannot restore is worthless — run `pg_restore --dry-run` or restore to a separate database to verify.
- **Encrypt if remote.** Never store database dumps on S3 / cloud storage without encryption.
- **Exclude from git.** Add `backups/` to `.gitignore`:
  ```
  backups/
  ```
- **Keep the connection string out of scripts.** Use the environment variable `DB_URL` or a `.env` file instead of hardcoding credentials.
