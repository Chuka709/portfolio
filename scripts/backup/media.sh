#!/usr/bin/env bash
# Зураг, медиа файлын нөөц (Supabase Storage-ийн S3). Хэрэглээ: scripts/backup/media.sh <хавтас>
# Орчны хувьсагч: S3_BUCKET, S3_ENDPOINT, S3_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY.
# <хавтас>/media-д татаж, bucket-ийн файлын тоотой тулгана.
set -euo pipefail
OUT="${1:?хавтас}"
: "${S3_BUCKET:?}" "${S3_ENDPOINT:?}" "${S3_REGION:?}"
mkdir -p "$OUT/media"
s3() { aws --endpoint-url "$S3_ENDPOINT" --region "$S3_REGION" "$@"; }
s3 s3 sync "s3://$S3_BUCKET" "$OUT/media" --only-show-errors --no-progress
remote=$(s3 s3 ls "s3://$S3_BUCKET" --recursive | grep -vc '/$' || true)
local_count=$(find "$OUT/media" -type f | wc -l)
[ "$remote" = "$local_count" ] || { echo "Медиа таарахгүй: bucket=$remote татсан=$local_count" >&2; exit 1; }
echo "media_files=$local_count" >>"$OUT/manifest.txt"
echo "Медиа: $local_count файл, $(du -sh "$OUT/media" | cut -f1)"
