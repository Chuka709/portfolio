# Портфолио сайт

Chuka-гийн бүтээсэн төслүүдийг (систем, газрын зураг, тоглоом, ном, контент) танилцуулах сайт.
Нэг Next.js апп нийтийн сайт болон Payload админыг үйлчилж, өгөгдлөө Supabase-д хадгална.

- **Стек:** Next.js 16 (App Router, TypeScript), Payload 3, Supabase Postgres + Storage, Vercel
- **Зарчим:** хурд ба аюулгүй байдал эхэнд. Нийтийн хуудас static + ISR, админ эрхтэй хүнд л.

## Локалд ажиллуулах

```bash
cp .env.example .env              # PAYLOAD_SECRET-д: openssl rand -hex 32
cp .env.test.example .env.test
docker compose up -d              # локал Postgres 17 (127.0.0.1:54329)
pnpm install
pnpm migrate                      # схемийг үүсгэнэ
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='урт-нууц-үг-12+' pnpm seed   # ангилал + анхны admin
pnpm dev                          # http://localhost:3000, админ: /admin
```

Анхны admin-ыг зөвхөн `pnpm seed`-ээр үүсгэнэ. Хоосон сайтад гаднаас «эхний admin» болж бүртгүүлэх замыг хаасан.

## Шалгалт

```bash
pnpm lint && pnpm typecheck
DATABASE_URI=postgres://postgres:postgres@127.0.0.1:54329/portfolio_test pnpm migrate
pnpm test:int                     # эрх, түгжээ, RLS, холбоос, файл
pnpm build && pnpm test:e2e       # HTTP толгой, CSP, JS хэмжээ
pnpm migrate:check                # схем өөрчилсөн ч migration бичээгүй бол унана
```

## Схем өөрчлөх

`push` унтраалттай. Коллекц өөрчилсний дараа `pnpm migrate:create <нэр>` ажиллуулж, шинэ migration-ы
`up` функцийн төгсгөлд `await lockdownPublicSchema(args)` гэж нэмнэ (шинэ хүснэгтэд RLS асаана).
CI-ийн тест RLS-гүй хүснэгт олдвол унана.

## Бүтэц

```
src/access/          эрхийн функцууд (admin, editor, нийтлэгдсэн эсэх)
src/collections/     Projects, Categories, Posts, Media, Inquiries, Users
src/globals/         SiteSettings
src/lib/             env шалгалт, аюулгүйн толгой, Supabase lockdown, query
src/proxy.ts         админд хүсэлт бүрт nonce-той CSP
src/migrations/      Postgres migration
tests/int, tests/e2e интеграцийн ба HTTP тест
docs/                Supabase, Vercel тохируулах заавар, аюулгүй байдал
```

Supabase, Vercel тохируулах алхам: [docs/setup.md](docs/setup.md). Аюулгүй байдал: [docs/security.md](docs/security.md).
