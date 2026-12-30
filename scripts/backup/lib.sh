# Нөөцийн скриптүүдийн нийтлэг функц. `source` хийж хэрэглэнэ.
# PG_IMAGE тавибал pg_dump/psql-ийг тэр Docker image-ээс ажиллуулна (Supabase 17-р хувилбартай
# ижил клиент хэрэгтэй тул CI-д postgres:17); тавихгүй бол локал хэрэгслийг ашиглана.
# Холболтын хаягийг аргумент биш орчны хувьсагчаар дамжуулна (ps, логт гарахгүй).

pg() {
  # pg <орчны хувьсагчийн нэр> <команд> [аргумент...]; команд дотор "$DB" нь холболтын хаяг.
  local var="$1"
  shift
  if [ -n "${PG_IMAGE:-}" ]; then
    docker run --rm -i --network host -u "$(id -u):$(id -g)" -e "DB=${!var}" -e PGSSLMODE -e PGSSLROOTCERT \
      -v "$WORK:/work" -w /work ${PGSSLROOTCERT:+-v "$PGSSLROOTCERT:$PGSSLROOTCERT:ro"} "$PG_IMAGE" sh -c "$*"
  else
    (cd "$WORK" && DB="${!var}" sh -c "$*")
  fi
}

# public схемийн хүснэгт бүрийн мөрийн тоо: "хүснэгт<TAB>тоо", нэрээр эрэмбэлсэн.
counts_sql="SELECT format('SELECT %L, count(*) FROM public.%I', table_name, table_name)
  FROM information_schema.tables
  WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name \\gexec"

counts() {
  pg "$1" "psql -d \"\$DB\" -X -q -At -F '	' -v ON_ERROR_STOP=1" <<<"$counts_sql" | sort
}
