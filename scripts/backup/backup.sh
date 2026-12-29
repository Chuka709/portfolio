#!/usr/bin/env bash
# Өгөгдлийн сангийн (public схем) нөөц. Хэрэглээ: scripts/backup/backup.sh <гаралтын хавтас>
#
# Орчны хувьсагч:
#   SOURCE_DATABASE_URI  нөөцлөх DB (Supabase-д Session pooler, порт 5432)
#   PG_IMAGE             (сонголт) pg хэрэгслийн Docker image, жишээ нь postgres:17.12-alpine
#
# Шифрлэх: scripts/backup/encrypt.sh. Сэргээж шалгах: scripts/backup/restore-check.sh.
# Гаралт: db.dump (pg_dump custom формат), counts-before.tsv, counts-after.tsv, manifest.txt.
# counts-before/after нь dump-ийн өмнө ба дараах мөрийн тоо: сэргээсэн DB-ийн тоо энэ хоёрын
# хооронд байх ёстой (dump хийх зуур маягтаар шинэ хүсэлт ирж болно).
set -euo pipefail
OUT="${1:?гаралтын хавтас}"
: "${SOURCE_DATABASE_URI:?SOURCE_DATABASE_URI хоосон}"
mkdir -p "$OUT"
WORK="$(cd "$OUT" && pwd)"
export WORK
# shellcheck source=lib.sh
. "$(dirname "$0")/lib.sh"

counts SOURCE_DATABASE_URI >"$WORK/counts-before.tsv"
pg SOURCE_DATABASE_URI 'pg_dump -d "$DB" -Fc -n public --no-owner --no-privileges -f db.dump'
counts SOURCE_DATABASE_URI >"$WORK/counts-after.tsv"

[ -s "$WORK/db.dump" ] || { echo "db.dump хоосон" >&2; exit 1; }
tables=$(wc -l <"$WORK/counts-after.tsv")
[ "$tables" -gt 0 ] || { echo "public схемд хүснэгт олдсонгүй" >&2; exit 1; }

{
  echo "created_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "tables=$tables"
  echo "rows_after=$(awk -F'\t' '{s+=$2} END {print s+0}' "$WORK/counts-after.tsv")"
  (cd "$WORK" && sha256sum db.dump counts-before.tsv counts-after.tsv)
} >"$WORK/manifest.txt"
echo "Нөөц: $tables хүснэгт, $(du -h "$WORK/db.dump" | cut -f1)"

