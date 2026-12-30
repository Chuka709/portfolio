# Аюулгүй байдал ба хурдны суурь (1-р шат)

| Чиглэл           | Хийсэн                                                                                                                                                                                                                    | Шалгалт              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Админ нэвтрэлт   | 5 буруу оролдлогоор 15 мин түгжинэ; HTTP-only cookie, prod-д Secure, SameSite=Lax; токен 2 цаг; API key унтраалттай; нууц үг ≥12                                                                                          | `tests/int/access`   |
| Анхны admin      | Хоосон DB-д гаднаас бүртгүүлэх боломжгүй; зөвхөн `pnpm seed`                                                                                                                                                              | int + e2e            |
| Эрх              | admin, editor, author (зөвхөн ноорог), viewer (зөвхөн харах); анхдагчаар хориглоно; нэвтрээгүй хүн зөвхөн нийтлэгдсэн контент; editor хэрэглэгч нэмэхгүй, өөрийн үүргийг өсгөхгүй; хүсэлтийг зөвхөн admin харна           | int                  |
| Supabase         | Бүх public хүснэгтэд RLS, anon/authenticated эрхгүй, ирээдүйн хүснэгтэд ч эрх олгохгүй; Data API-г унтраах заавар                                                                                                         | `tests/int/database` |
| API              | GraphQL унтраалттай; maxDepth 3; CSRF, CORS зөвхөн өөрийн домэйн; API хариунд `default-src 'none'; sandbox`                                                                                                               | e2e                  |
| Файл             | Зөвхөн JPEG/PNG/WebP/AVIF, SVG, MP4/WebM; 8 MB (SVG 1 MB). SVG-г allowlist цэвэрлэгч дахин бүтээнэ (script, style, foreignObject, on*, гадны/`javascript:`/`data:` холбоос, DOCTYPE/ENTITY хасагдана); `/api` CSP sandbox | unit, int            |
| Нийтлэх          | «Төсөл оруулах нэгдсэн загвар»-ын 14 зүйл, зургийн төрөл/харьцаа/хэмжээ, alt, англи нэр+тайлбарыг сервер шалгана (админы товчийг тойрсон API хүсэлтийг ч)                                                                 | unit, int            |
| Холбоос          | Зөвхөн `https://` (ноорогт ч шалгана); render хийхдээ ч `safeHref`, өнгийг `safeHex` (inline style-д CSS injection-гүй)                                                                                                   | int, unit, e2e       |
| Хуудас, цэс      | Товч, цэсний холбоос зөвхөн дотоод зам эсвэл https (ноорогт ч); текстийн холбоосыг render-т `safeHref`; блок 20 хүртэл; системийн зам slug болохгүй; брэнд, цэсийг зөвхөн admin                                           | unit, int            |
| Урьдчилан харах  | `/preview/*` зөвхөн нэвтэрсэн admin/editor, бусдад 404; `no-store`, noindex; Live Preview зөвхөн өөрийн домэйны мессеж                                                                                                    | e2e                  |
| Брэнд өнгө       | `#RRGGBB`-ээс өөр утга `<head>`-ийн style-д орохгүй; тодрол 4.5:1 (фокус 3:1)-ээс доош бол хадгалахгүй                                                                                                                    | unit, int            |
| Товлосон нийтлэл | `/api/payload-jobs/run` зөвхөн admin эсвэл `CRON_SECRET` (≥32, timingSafeEqual); ажил товлосон хүний эрхээр                                                                                                               | unit, int, e2e       |
| HTTP толгой      | CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP, CORP; нийтийн хуудсанд COEP; `X-Powered-By` хассан                                                                                        | e2e                  |
| CSP              | Нийтийн хуудас static: `script-src 'self' 'unsafe-inline'` + JS-д SRI; админд хүсэлт бүрт nonce + `strict-dynamic`                                                                                                        | e2e                  |
| Нууц түлхүүр     | Зөвхөн env-д; `.env*` git-д орохгүй; prod-д PAYLOAD_SECRET ≥32 тэмдэгт, S3 заавал; CI-д gitleaks                                                                                                                          | CI                   |
| Сангууд          | Dependabot долоо хоног бүр; CI-д `pnpm audit --audit-level high`; happy-dom, dompurify-г override-оор засварласан хувилбарт                                                                                               | CI                   |
| Нийтийн хуудас   | Зөвхөн нийтлэгдсэн (`overrideAccess: false`); ноорог 404; slug regex-ээр шалгаж DB-д хандахгүй 404; цэс, кейсийн холбоос `safeHref`; JSON-LD `<` escape (docs/pages.md)                                                   | e2e, unit            |
| Холбоо барих     | Server action (Origin шалгалт), серверийн шалгалт, honeypot, IP тутам цагт 3 / сайтад 30 (DB), IP-г HMAC hash-аар л; Inquiries нийтийн API-д хаалттай                                                                     | unit, int, e2e       |
| Хурд             | Нүүр static + ISR, tag-аар шинэчлэлт; next/font өөрийн домэйноос; зураг AVIF/WebP хэмжээгээр; нүүрний JS ≤140 KB хязгаар CI-д                                                                                             | e2e                  |
| Нөөц             | Долоо хоног бүр `pg_dump` (+ медиа), хоосон DB-д сэргээж мөрийн тоо, RLS-ийг тулгана; age-ээр шифрлэж 90 хоног (docs/backup.md)                                                                                           | CI, `backup.yml`     |
| OWASP ZAP        | PR бүрт prod build дээр baseline (идэвхгүй) шалгалт; WARN ч CI-г унагана; зөвшөөрсөн 5 дүрэм шалтгаантайгаа `.zap/rules.tsv`-д; бодит сайтад Vercel CDN-ийн 3 толгойг INFO (`.zap/rules-live.tsv`)                        | CI                   |

## Мэдэгдэж буй үлдэгдэл

- Нүүрний JS ~135 KB (gzip): нүүрэнд өөрийн JS байхгүй, бүгд React 19 (≈72 KB) ба Next.js-ийн router (≈45 KB). App Router-тэй үед 120 KB-аас доош буулгах боломжгүй тул зорилтыг 140 KB болгосон (2026.12.29); CI энэ хязгаараар шалгана.
- Payload админы өнгөний горимыг тодорхойлдог жижиг inline скрипт nonce-гүй тул CSP-д хаагдана; горимыг серверийн client hint-ээр тодорхойлно. Хөтөч дээр шалгаагүй.
- Маягтын IP тутмын хязгаар хийгдсэн; нэвтрэлтийг 5 буруу оролдлогоор түгжинэ (IP тутмын хязгааргүй).
- Маягтын IP-г `x-forwarded-for`-оос авна: Vercel энэ толгойг өөрөө тавьдаг; өөр хостинг дээр прокси тохируулах хэрэгтэй.
- Хүсэлтийг хадгалах хугацаа (устгах дүрэм) тогтоогоогүй; админ гараар устгана.
- Нийтийн сайт MPA (энгийн `<a>`): next/link-ийн клиент кодыг хасаж нүүрний JS ~137 KB-д барьсан.
  Шилжилтийг Speculation Rules-ээр хурдасгана (inline, `'unsafe-inline'`-д багтана; CSP өөрчлөгдөөгүй).
- Имэйл илгээгч (нууц үг сэргээх) холбоогүй; одоогоор консолд бичнэ.
