#!/usr/bin/env bash
# Нөөцийн хавтсыг нэг файл болгон age-ээр шифрлэж, шифрлээгүй файлыг устгана.
# Хэрэглээ: AGE_RECIPIENT=age1... scripts/backup/encrypt.sh <хавтас>
# Тайлах: age -d -i <хувийн түлхүүр> backup.tar.age | tar -xf -
set -euo pipefail
DIR="${1:?хавтас}"
: "${AGE_RECIPIENT:?AGE_RECIPIENT хоосон: шифрлээгүй нөөцийг хадгалахгүй}"
case "$AGE_RECIPIENT" in age1*) ;; *) echo "AGE_RECIPIENT нь age1-ээр эхлэх нийтийн түлхүүр байх ёстой" >&2; exit 1 ;; esac
files=$(cd "$DIR" && ls -A | grep -vE '^(backup\.tar\.age|restore\.list|counts-restored\.tsv|compare\.tsv)$')
# shellcheck disable=SC2086
tar -C "$DIR" -cf - $files | age -r "$AGE_RECIPIENT" -o "$DIR/backup.tar.age"
(cd "$DIR" && rm -rf $files restore.list counts-restored.tsv compare.tsv)
echo "Шифрлэсэн: $(du -h "$DIR/backup.tar.age" | cut -f1)"
