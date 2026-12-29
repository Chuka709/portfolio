# Supabase ба Vercel тохируулах

Хөгжүүлэлт (dev) ба үйлдвэрлэл (prod) тусдаа DB-тэй байна. Vercel-ийн Preview орчин dev DB-г, Production орчин prod DB-г ашиглана.

## 1. Supabase: 2 төсөл

Supabase бүртгэлдээ 2 шаттай нэвтрэлт (2FA) асаагаад, дараах алхмыг **dev** ба **prod** хоёр төсөлд тус тусад нь хийнэ.

1. **New project**: нэр `portfolio-dev`, `portfolio-prod`. Бүс нутгийг Монголд ойрыг (жишээ нь Singapore эсвэл Tokyo). DB нууц үгийг урт, санамсаргүй үүсгээд нууц үгийн менежерт хадгална.
2. **Data API-г унтраах:** Project Settings → Data API → API-г унтраана. Сайт Supabase-ийн API-г ашигладаггүй, Payload DB-д шууд холбогддог. Migration ч бас бүх хүснэгтэд RLS асааж, `anon`/`authenticated` эрхийг хасдаг тул хоёр давхар хамгаалалт болно.
3. **Холболтын хаяг:** дээд хэсгийн **Connect** → **Transaction pooler** (порт 6543) хаягийг хуулна. `[YOUR-PASSWORD]`-ийг DB нууц үгээр солино. Энэ нь `DATABASE_URI`.
4. **SSL:** Database Settings → SSL Configuration → **Enforce SSL** асаана, **Download certificate**-ээр гэрчилгээг татна. Файлын агуулгыг `DATABASE_CA_CERT`-д тавина (Vercel-д олон мөрөөр нь шууд буулгаж болно).
5. **Storage:** Storage → **New bucket** `media`, **Public биш** (зураг сайтын `/api/media/file/...`-ээр эрхийн шалгалттай гарна).
6. **S3 түлхүүр:** Storage → Settings → S3 → **New access key**. Endpoint (`https://<project_ref>.storage.supabase.co/storage/v1/s3`), Region, Access key ID, Secret-ийг хуулна. Supabase-ийн зааварт эдгээр түлхүүр RLS-ийг алгасдаг, зөвхөн серверт хадгална гэжээ.

> Supabase-ийн үнэгүй багцад 7 хоногийн турш DB-д хандалт бага бол төсөл түр зогсдог (Supabase-ийн «Project Pausing» заавар). Нийтийн хуудас static тул prod DB-д өдөр бүр хүсэлт очихгүй байж болно. Зогсвол Dashboard-оос сэргээнэ; байнга ажиллуулах бол Pro багц хэрэгтэй.

## 2. Анхны өгөгдөл ба admin (prod)

Өөрийн компьютерийн терминалд, файлд хадгалалгүйгээр:

```bash
DATABASE_URI='<prod transaction pooler>' DATABASE_CA_CERT="$(cat prod-ca.crt)" REQUIRE_S3=false \
PAYLOAD_SECRET='<prod secret>' NODE_ENV=production pnpm migrate
DATABASE_URI='...' DATABASE_CA_CERT="$(cat prod-ca.crt)" REQUIRE_S3=false PAYLOAD_SECRET='...' \
ADMIN_EMAIL='таны имэйл' ADMIN_PASSWORD='12+ тэмдэгт' pnpm seed
```

Терминалын түүхэнд нууц үг үлдээхгүйн тулд мөрийн өмнө зай (space) тавьж эсвэл дараа нь `history -d`-ээр устгана.

## 3. Vercel

1. vercel.com → **Add New → Project** → GitHub-аас энэ репог сонгоно. Vercel-ийн GitHub апп-д зөвхөн энэ репод хандах эрх өгнө.
2. **Build Command:** `pnpm ci:build` (migration ажиллуулаад build хийнэ). Бусдыг анхдагчаар.
3. **Environment Variables** (бүгдийг **Sensitive** гэж тэмдэглэнэ):

| Хувьсагч                                                               | Production                                     | Preview                                |
| ---------------------------------------------------------------------- | ---------------------------------------------- | -------------------------------------- |
| `DATABASE_URI`                                                         | prod transaction pooler                        | dev transaction pooler                 |
| `DATABASE_CA_CERT`                                                     | prod гэрчилгээ                                 | dev гэрчилгээ                          |
| `PAYLOAD_SECRET`                                                       | `openssl rand -hex 32` (шинэ)                  | өөр шинэ утга                          |
| `NEXT_PUBLIC_SERVER_URL`                                               | `https://<төсөл>.vercel.app` (дараа нь домэйн) | хоосон (Vercel-ийн хаягийг өөрөө авна) |
| `S3_BUCKET`                                                            | `media`                                        | `media`                                |
| `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | prod-ийн                                       | dev-ийн                                |
| `CRON_SECRET`                                                          | `openssl rand -hex 32` (шинэ)                  | өөр шинэ утга                          |

4. Settings → **Deployment Protection**: Preview-д Vercel Authentication асаалттай байлгана.
5. Vercel бүртгэлд 2FA асаана.

Анхны deploy нь `*.vercel.app` хаяг дээр гарна. Сайт `noindex` тул хайлтад орохгүй; домэйн холбох, нээлтийг 6-р шатанд хийнэ.

## 4. GitHub

- Settings → Branches: `main`-д **branch protection** (PR заавал, CI ногоон байх).
- Dependabot alerts, security updates асаана (Settings → Code security).

## Товлосон нийтлэл (Vercel Cron)

`vercel.json` нь `/api/payload-jobs/run`-ийг өдөрт нэг удаа (УБ-ын 06:00) дуудна; Vercel нь `CRON_SECRET`-ийг
`Authorization: Bearer`-ээр автоматаар илгээнэ, өөр хэн ч ажиллуулж чадахгүй. Hobby багц өдөрт нэгээс олон cron
зөвшөөрдөггүй тул анхдагч нь өдөр бүр. Pro багцтай бол `schedule`-ийг `*/5 * * * *` болгоход 5 минутын нарийвчлалтай
болно. Яаралтай бол админ хэрэглэгч `/api/payload-jobs/run`-ийг нэвтэрсэн үедээ нээж ажиллуулж болно.
