# Supabase ба Vercel тохируулах

Supabase-д **ганц prod төсөл** (`portfolio-prod`) байна: үнэгүй багц 2 төсөл зөвшөөрдөг, нэг нь өөр ажилд
ашиглагдаж байгаа. Хөгжүүлэлт локал Postgres дээр (`docker compose up -d`, README). Vercel-ийн **Production** орчин л
prod DB-д холбогдоно. **Preview орчинд DB-ийн хувьсагч өгөхгүй**, Preview-ийг prod DB-д хэзээ ч холбохгүй: PR-ийн код
merge хийгдээгүй байхад жинхэнэ өгөгдөлд migration ажиллуулах, бичих эрсдэлтэй.

## 1. Supabase: prod төсөл

Supabase бүртгэлдээ 2 шаттай нэвтрэлт (2FA) асаагаад, дараах алхмыг хийнэ. Дараа нь dev төсөл нэмбэл ижил алхмаар.

1. **New project**: нэр `portfolio-prod`. Бүс нутгийг Монголд ойрыг (жишээ нь Singapore эсвэл Tokyo). DB нууц үгийг урт, санамсаргүй үүсгээд нууц үгийн менежерт хадгална.
2. **Data API-г унтраах:** Project Settings → Data API → API-г унтраана. Сайт Supabase-ийн API-г ашигладаггүй, Payload DB-д шууд холбогддог. Migration ч бас бүх хүснэгтэд RLS асааж, `anon`/`authenticated` эрхийг хасдаг тул хоёр давхар хамгаалалт болно.
3. **Холболтын хаяг:** дээд хэсгийн **Connect** → **Transaction pooler** (порт 6543) хаягийг хуулна. `[YOUR-PASSWORD]`-ийг DB нууц үгээр солино. Энэ нь `DATABASE_URI`.
4. **SSL:** Database Settings → SSL Configuration → **Enforce SSL** асаана, **Download certificate**-ээр гэрчилгээг татна. Файлын агуулгыг `DATABASE_CA_CERT`-д тавина (Vercel-д олон мөрөөр нь шууд буулгаж болно).
5. **Storage:** Storage → **New bucket** `media`, **Public биш** (зураг сайтын `/api/media/file/...`-ээр эрхийн шалгалттай гарна).
6. **S3 түлхүүр:** Storage → Settings → S3 → **New access key**. Endpoint (`https://<project_ref>.storage.supabase.co/storage/v1/s3`), Region, Access key ID, Secret-ийг хуулна. Supabase-ийн зааварт эдгээр түлхүүр RLS-ийг алгасдаг, зөвхөн серверт хадгална гэжээ.

> Supabase-ийн үнэгүй багцад 7 хоногийн турш DB-д хандалт бага бол төсөл түр зогсдог (Supabase-ийн «Project Pausing» заавар). Нийтийн хуудас static тул prod DB-д өдөр бүр хүсэлт очихгүй байж болно. Зогсвол Dashboard-оос сэргээнэ; байнга ажиллуулах бол Pro багц хэрэгтэй.

## 2. Анхны өгөгдөл ба admin (prod)

Migration нь Vercel-ийн build бүрт (`pnpm ci:build`) өөрөө ажилладаг. 4 ангилал ба анхны admin-ийг нэг удаа
**GitHub Actions-ийн «Анхны өгөгдөл»** workflow (`.github/workflows/seed.yml`) үүсгэнэ: компьютерт юу ч суулгахгүй.
Workflow эхлээд migration-ыг ажиллуулдаг тул Vercel-ээс өмнө ч, дараа ч ажиллуулж болно.

1. **GitHub → Settings → Environments → New environment** `seed`. «Deployment branches and tags»-д
   **Selected branches** → зөвхөн `main`. Хүсвэл «Required reviewers»-д өөрийгөө нэмбэл ажиллуулах бүрт батлах товч гарна.
2. Тэр environment-ийн **Environment secrets**-д 4 secret (Repository secret биш, зөвхөн энэ environment-д):

| Secret             | Утга                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `DATABASE_URI`     | prod-ийн **Transaction pooler** хаяг (порт 6543), `[YOUR-PASSWORD]`-ийг DB нууц үгээр сольсон |
| `DATABASE_CA_CERT` | 1-р хэсгийн 4-р алхмын гэрчилгээний файлын агуулга (олон мөрөөр нь шууд буулгана)             |
| `ADMIN_EMAIL`      | admin-аар нэвтрэх имэйл                                                                       |
| `ADMIN_PASSWORD`   | 12+ тэмдэгт, санамсаргүй, нууц үгийн менежерт хадгалсан                                       |

3. **Actions → «Анхны өгөгдөл» → Run workflow** (branch `main`) → ногоон болохыг хүлээнэ. Лог дээр
   «Ангилал нэмэв» ба «Анхны admin үүсгэв: \*\*\*» мөрүүд гарна (имэйл нуугдана).
4. **Ажилласны дараа `ADMIN_PASSWORD` secret-ийг устгана** (Settings → Environments → seed). Admin-ийн
   нууц үгийг дараа нь `/admin`-аас солино. `DATABASE_URI`, `DATABASE_CA_CERT`-ийг дахин хэрэглэхгүй бол бас устгана.

Анхаарах:

- `PAYLOAD_SECRET`-ийг GitHub-д оруулахгүй: migration, seed хоёрт түүний утга хэрэглэгддэггүй тул workflow нь
  зөвхөн тухайн ажиллагаанд түр утга үүсгэнэ. Vercel-ийн `PAYLOAD_SECRET` зөвхөн Vercel-д байна.
- Давтан ажиллуулахад аюулгүй: ажилласан migration-ыг алгасна, байгаа ангиллыг дахин үүсгэхгүй, DB-д хэрэглэгч
  байвал admin үүсгэхгүй.
- Нийтийн репо тул лог хэнд ч харагдана; бүх нууц утга secret-ээс уншигдаж, GitHub логт `***` болгож нуудаг.

<details>
<summary>Өөр зам: өөрийн компьютерийн терминалаас</summary>

Файлд хадгалалгүйгээр (мөрийн өмнө зай тавьж, терминалын түүхэнд үлдээхгүй):

```bash
DATABASE_URI='<prod transaction pooler>' DATABASE_CA_CERT="$(cat prod-ca.crt)" REQUIRE_S3=false REQUIRE_CRON=false \
PAYLOAD_SECRET="$(openssl rand -hex 32)" NODE_ENV=production pnpm migrate
DATABASE_URI='...' DATABASE_CA_CERT="$(cat prod-ca.crt)" REQUIRE_S3=false REQUIRE_CRON=false \
PAYLOAD_SECRET="$(openssl rand -hex 32)" NODE_ENV=production ADMIN_EMAIL='таны имэйл' ADMIN_PASSWORD='12+ тэмдэгт' pnpm seed
```

</details>

## 3. Vercel

1. vercel.com → **Add New → Project** → GitHub-аас энэ репог сонгоно. Vercel-ийн GitHub апп-д зөвхөн энэ репод хандах эрх өгнө.
2. **Build Command:** `pnpm ci:build` (migration ажиллуулаад build хийнэ). Бусдыг анхдагчаар.
3. **Environment Variables** (бүгдийг **Sensitive** гэж тэмдэглэнэ):

| Хувьсагч                                                               | Production                                     |
| ---------------------------------------------------------------------- | ---------------------------------------------- |
| `DATABASE_URI`                                                         | prod transaction pooler                        |
| `DATABASE_CA_CERT`                                                     | prod гэрчилгээ                                 |
| `PAYLOAD_SECRET`                                                       | `openssl rand -hex 32` (шинэ)                  |
| `NEXT_PUBLIC_SERVER_URL`                                               | `https://<төсөл>.vercel.app` (дараа нь домэйн) |
| `S3_BUCKET`                                                            | `media`                                        |
| `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | prod-ийн                                       |
| `CRON_SECRET`                                                          | `openssl rand -hex 32` (шинэ)                  |

Хувьсагч бүрийг нэмэхдээ орчноос зөвхөн **Production**-ийг сонгоно; **Preview** ба **Development**-ийн
тэмдгийг арилгана. Preview-д DB байхгүй тул PR-ийн Preview build амжилтгүй болно (код «Орчны хувьсагч дутуу»
гэж зогсоно); энэ нь хүлээгдсэн зүйл, PR-ийг CI шалгадаг. Улаан тэмдэг харагдахгүй байлгах бол
Settings → Git (шинэ цэсэнд Build and Deployment) → **Ignored Build Step**-д «Only build production»-ийг сонгоно.

4. Settings → **Deployment Protection**: Preview-д Vercel Authentication асаалттай байлгана.
5. Vercel бүртгэлд 2FA асаана.

6. **Функцийн бүс** (`vercel.json`-ийн `regions`): Supabase-ийн бүстэй ижил байна (Supabase → Project Settings →
   General → Region). Singapore → `sin1` (одоогийн тохиргоо), Tokyo → `hnd1`, Seoul → `icn1`, Mumbai → `bom1`. Анхдагч `iad1`
   (Вашингтон) үед админы хүсэлт бүр DB-ээс хэдэн арван удаа тив дамжин асуудаг тул удаан. Одоогийн бүсийг
   «Сайтын хяналт»-ын лог дахь `x-vercel-id`-ийн сүүлийн хэсэг харуулна.

Анхны deploy нь `*.vercel.app` хаяг дээр гарна. Сайт `noindex` тул хайлтад орохгүй; домэйн холбох, нээлтийг 6-р шатанд хийнэ.

## 4. GitHub

- Settings → Branches: `main`-д **branch protection** (PR заавал, CI ногоон байх).
- Dependabot alerts, security updates асаана (Settings → Code security).

## Товлосон нийтлэл (Vercel Cron)

`vercel.json` нь `/api/payload-jobs/run`-ийг өдөрт нэг удаа (УБ-ын 06:00) дуудна; Vercel нь `CRON_SECRET`-ийг
`Authorization: Bearer`-ээр автоматаар илгээнэ, өөр хэн ч ажиллуулж чадахгүй. Hobby багц өдөрт нэгээс олон cron
зөвшөөрдөггүй тул анхдагч нь өдөр бүр. Pro багцтай бол `schedule`-ийг `*/5 * * * *` болгоход 5 минутын нарийвчлалтай
болно. Яаралтай бол админ хэрэглэгч `/api/payload-jobs/run`-ийг нэвтэрсэн үедээ нээж ажиллуулж болно.

## Захидлын имэйл мэдэгдэл (Resend)

«Холбоо барих» маягтаар захидал ирэхэд танд имэйл ирнэ (захидал админы «Хүсэлтүүд»-д хадгалагдсаар).
Имэйлд «Хариулах» дарвал шууд илгээгч рүү очно. Тохиргоогүй бол мэдэгдэл унтраастай, маягт хэвийн ажиллана.
Resend-ийн үнэгүй багц: сард 3,000, өдөрт 100 имэйл; спамаас хамгаалж өдөрт 40-өөс олон мэдэгдэл явуулахгүй
(`src/lib/notify.ts`). Зочны бичсэн текст энгийн текстээр очно (HTML-гүй).

1. resend.com-д бүртгүүлнэ (мэдэгдэл хүлээн авах имэйлээрээ).
2. **API Keys** → **Create API key**: нэр `portfolio`, Permission **Sending access**, Domain **All domains**
   (домэйн нэмсний дараа `munkhly.com`-оор хязгаарлаж болно). Түлхүүрийг хуулна (`re_` -ээр эхэлнэ, дахин харагдахгүй).
3. Vercel → portfolio → Settings → Environment Variables (**Production**):
   - `RESEND_API_KEY` = хуулсан түлхүүр (Sensitive асаана)
   - `CONTACT_NOTIFY_TO` = мэдэгдэл авах имэйл (1-р алхмын Resend бүртгэлийн имэйл)
4. Redeploy (Deployments → сүүлийнх → Redeploy). Маягтаар туршиж үзнэ.

Анхдагч илгээгч нь Resend-ийн туршилтын `onboarding@resend.dev`: зөвхөн Resend бүртгэлийн имэйл рүү илгээнэ.
Өөр хаяг руу авах, эсвэл `munkhly.com`-оос илгээх бол домэйнээ баталгаажуулна:

5. Resend → **Domains** → **Add domain** → `munkhly.com` (Region: Tokyo эсвэл ойрын).
6. Resend-ийн харуулсан DNS бичлэгүүдийг (DKIM TXT, SPF MX ба TXT; `send` дэд домэйн дээр) Cloudflare → DNS → Records-д
   яг ижил нэр, утгаар нэмнэ (Proxy status: **DNS only**). Resend → **Verify DNS records**.
7. Vercel-д `CONTACT_NOTIFY_FROM` = `munkhly.com <noreply@munkhly.com>` нэмээд redeploy.

Хариулах хаяг нь зочны имэйл тул `noreply@` хаяг руу хариу очихгүй. Нууцлалын хуудсандаа захидлыг Resend-ээр
дамжуулж танд мэдэгддэгийг нэг өгүүлбэрээр дурдахыг зөвлөж байна.
