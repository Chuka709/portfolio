#!/usr/bin/env bash
# OWASP ZAP baseline (идэвхгүй) шалгалт: ажиллаж буй сайтыг 2 минут spider-ээр тойрч,
# толгой, cookie, мэдээлэл задруулалт зэргийг шалгана. Халдлага хийхгүй.
# Хэрэглээ: scripts/zap-baseline.sh http://localhost:3100
set -euo pipefail
TARGET="${1:?target URL}"
# Image-ийг digest-ээр бэхэлсэн (stable, 2026-12-29).
IMAGE='ghcr.io/zaproxy/zaproxy:stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c'
OUT="${ZAP_OUT:-test-results/zap}"
mkdir -p "$OUT"
cp .zap/rules.tsv "$OUT/rules.tsv"
chmod -R a+rwX "$OUT"
status=0
docker run --rm --network host -v "$PWD/$OUT:/zap/wrk:rw" "$IMAGE" \
  zap-baseline.py -t "$TARGET" -m 2 -c rules.tsv -r report.html -J report.json -w report.md \
  -z "-config spider.maxDuration=2" ${ZAP_EXTRA:-} || status=$?
[ -f "$OUT/report.md" ] && cat "$OUT/report.md"
# 0 = асуудалгүй, 1 = FAIL, 2 = WARN, 3 = ZAP-ийн алдаа.
exit "$status"
