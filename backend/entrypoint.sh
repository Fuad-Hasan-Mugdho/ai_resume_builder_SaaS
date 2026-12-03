#!/bin/sh
set -e
# Apply database migrations. Databases created by the old `prisma db push`
# workflow have no migration history, so baseline them once (P3005).
if ! OUTPUT=$(npx prisma migrate deploy 2>&1); then
  echo "$OUTPUT"
  if echo "$OUTPUT" | grep -q "P3005"; then
    echo "Existing schema without migration history detected - baselining."
    npx prisma db push --skip-generate
    npx prisma migrate resolve --applied 0_init
  else
    exit 1
  fi
else
  echo "$OUTPUT"
fi
exec node dist/main
