#!/usr/bin/env bash
# age-ийг тогтсон хувилбараар суулгана. Ubuntu-ийн apt-ийн age (1.1) нь `age-keygen`-ийн анхдагч
# post-quantum түлхүүрийг (age1pq1..., ML-KEM-768 + X25519) дэмждэггүй тул ашиглахгүй.
# `go install` нь модулийг proxy.golang.org-оос татаж, Go-гийн нийтийн checksum DB (sum.golang.org)-тэй
# тулгадаг: эх кодыг өөрчилсөн бол суулгалт зогсоно.
# Хэрэглээ: scripts/backup/install-age.sh [хавтас]  (анхдагч: $RUNNER_TEMP/age-bin, GITHUB_PATH-д нэмнэ)
set -euo pipefail
AGE_VERSION=v1.4.0
BIN="${1:-${RUNNER_TEMP:-/tmp}/age-bin}"
mkdir -p "$BIN"

command -v go >/dev/null || { echo "Go олдсонгүй (age суулгахад хэрэгтэй)" >&2; exit 1; }

env -u GOFLAGS -u GONOSUMDB -u GONOSUMCHECK -u GOINSECURE -u GOPRIVATE -u GONOPROXY \
  GOBIN="$BIN" GOPROXY=https://proxy.golang.org GOSUMDB=sum.golang.org GOTOOLCHAIN=auto \
  CGO_ENABLED=0 go install -trimpath \
  "filippo.io/age/cmd/age@$AGE_VERSION" "filippo.io/age/cmd/age-keygen@$AGE_VERSION"

got="$("$BIN/age" --version)"
[ "$got" = "$AGE_VERSION" ] || { echo "age-ийн хувилбар таарсангүй: $got" >&2; exit 1; }
[ -n "${GITHUB_PATH:-}" ] && echo "$BIN" >>"$GITHUB_PATH"
echo "age $got: $BIN"
