# Ажлын дүрэм

- Хариу, баримт бичиг монголоор; код, commit англиар.
- Хурд ба аюулгүй байдал эхэнд: docs/security.md-ийн дүрмийг сулруулахгүй.
- Схем өөрчилбөл `pnpm migrate:create <нэр>`, шинэ migration-ы төгсгөлд `lockdownPublicSchema(args)`.
- Нууц утга repo-д хэзээ ч бичихгүй. `.env*` (example-ээс бусад) git-д орохгүй.
- PR бүр CI ногоон байх: lint, typecheck, audit, migrate:check, test:int, build, test:e2e.
- Өнгө, хэмжээ, хугацааг зөвхөн `src/styles/tokens.css`-ийн токеноор (docs/design-system.md). CMS-ийн холбоос, өнгийг `safeHref`, `safeHex`-ээр.
