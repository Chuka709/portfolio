#!/usr/bin/env bash
# Нөөцийг хоосон DB-д сэргээж, бүх хүснэгт, мөрийн тоо таарч байгааг шалгана.
# Хэрэглээ: scripts/backup/restore-check.sh <нөөцийн хавтас (db.dump, counts-*.tsv)>
#
# Орчны хувьсагч:
#   TARGET_DATABASE_URI  сэргээх ХООСОН DB (үйлдвэрлэлийн DB биш!)
#   PG_IMAGE             (сонголт) backup.sh-тэй адил
set -euo pipefail
DIR="${1:?нөөцийн хавтас}"
: "${TARGET_DATABASE_URI:?TARGET_DATABASE_URI хоосон}"
WORK="$(cd "$DIR" && pwd)"
export WORK
# shellcheck source=lib.sh
. "$(dirname "$0")/lib.sh"

(cd "$WORK" && sha256sum -c --quiet <(grep -E '^[0-9a-f]{64} ' manifest.txt))

existing=$(pg TARGET_DATABASE_URI "psql -d \"\$DB\" -X -At -c \"SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'\"")
[ "$existing" = 0 ] || { echo "Зорилтот DB хоосон биш ($existing хүснэгт): сэргээхгүй" >&2; exit 1; }

# public схем зорилтот DB-д аль хэдийн байдаг тул түүнийг үүсгэх мөрийг алгасна.
pg TARGET_DATABASE_URI 'pg_restore -l db.dump' | grep -vE '(SCHEMA - public|COMMENT - SCHEMA public) ' >"$WORK/restore.list"
pg TARGET_DATABASE_URI 'pg_restore -d "$DB" --no-owner --no-privileges --exit-on-error -L restore.list db.dump'
counts TARGET_DATABASE_URI >"$WORK/counts-restored.tsv"

# Хүснэгт бүр: before <= restored <= after (dump хийх зуур мөр нэмэгдэж болно).
fail=0
join -t $'\t' -a1 -a2 -e MISSING -o 0,1.2,1.3,2.2 \
  <(join -t $'\t' -a1 -a2 -e MISSING -o 0,1.2,2.2 "$WORK/counts-before.tsv" "$WORK/counts-after.tsv") \
  "$WORK/counts-restored.tsv" >"$WORK/compare.tsv"
[ -s "$WORK/compare.tsv" ] || { echo "Харьцуулах мөр алга" >&2; exit 1; }
while IFS=$'\t' read -r t before after restored; do
  if [ "$restored" = MISSING ] || [ "$after" = MISSING ] || [ "$before" = MISSING ] ||
    [ "$restored" -lt "$before" ] || [ "$restored" -gt "$after" ]; then
    echo "ТААРАХГҮЙ: $t өмнө=$before дараа=$after сэргээсэн=$restored" >&2
    fail=1
  fi
done <"$WORK/compare.tsv"

migrations=$(awk -F'\t' '$1=="payload_migrations"{print $2}' "$WORK/counts-restored.tsv")
[ -n "$migrations" ] && [ "$migrations" -gt 0 ] || { echo "payload_migrations хоосон" >&2; fail=1; }
rls_off=$(pg TARGET_DATABASE_URI "psql -d \"\$DB\" -X -At -c \"SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity\"")
[ "$rls_off" = 0 ] || { echo "RLS-гүй хүснэгт: $rls_off" >&2; fail=1; }

[ "$fail" = 0 ] || exit 1
echo "Сэргээлт амжилттай: $(wc -l <"$WORK/counts-restored.tsv") хүснэгт, $(awk -F'\t' '{s+=$2} END {print s+0}' "$WORK/counts-restored.tsv") мөр, migration $migrations"
