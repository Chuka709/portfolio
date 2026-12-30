# Нөөц ба сэргээлт

Supabase-ийн үнэгүй багцын өөрийн нөөцөд найдахгүй: долоо хоног бүр `pg_dump`-аар тусдаа газар
(GitHub Actions-ийн artifact) нөөцөлнө. Нөөц бүрийг хадгалахаас өмнө хоосон DB-д сэргээж шалгадаг тул
«сэргээх тест» долоо хоног бүр автоматаар хийгдэнэ.

| Юу               | Хаана                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| Хуваарь          | Даваа 02:00 (УБ), `.github/workflows/backup.yml`; Actions → «Нөөц» → **Run workflow**-оор гараар ч                   |
| Агуулга          | `public` схемийн бүх хүснэгт (`pg_dump -Fc`), мөрийн тоо, sha256; тохируулсан бол Storage-ийн медиа                  |
| Шалгалт          | Хоосон Postgres 17-д сэргээж: бүх хүснэгт бий, мөрийн тоо таарна, migration бий, бүх хүснэгтэд RLS асаалттай         |
| Шифрлэлт         | [age](https://age-encryption.org)-ийн нийтийн түлхүүрээр. Хувийн түлхүүр зөвхөн танд; GitHub, Actions тайлж чадахгүй |
| Хадгалах хугацаа | 90 хоног (≈13 нөөц)                                                                                                  |
| PR бүрт          | CI нь туршилтын DB-г нөөцлөх → шифрлэх → тайлах → сэргээх бүх замыг шалгана (`scripts/backup/`)                      |

Репо нийтийн тул artifact-ийг GitHub-д нэвтэрсэн хэн ч татаж болно. Иймд нөөц **заавал шифрлэгдэнэ**:
`BACKUP_AGE_RECIPIENT` тохируулаагүй бол нөөц огт хадгалагдахгүй, лог дээр өгөгдөл гарахгүй.

## Нэг удаагийн тохиргоо

1. **Түлхүүр:** өөрийн компьютер дээр `age-keygen -o portfolio-backup.key`. Файлыг нууц үгийн
   менежерт (эсвэл офлайн USB-д) хадгалаад компьютероос устгана. Гарсан `Public key: age1...` мөрийг хуулна.
   Хувийн түлхүүрээ алдвал нөөцийг хэн ч тайлж чадахгүй.

   **Түлхүүрийн төрөл:** шинэ age (жишээ нь Windows-д `winget install FiloSottile.age`-ээр суулгасан) анхдагчаар
   post-quantum (ML-KEM-768 + X25519) түлхүүр үүсгэдэг: нийтийн түлхүүр нь `age1pq1...`-ээр эхэлж, нэлээд урт.
   Хуучин `age1...` (X25519, `age-keygen -pq=false`) түлхүүр ч ажиллана. Workflow нь age-ийг
   `scripts/backup/install-age.sh`-ээр тогтсон хувилбараар (v1.4.0) суулгадаг тул хоёуланг дэмжинэ;
   Ubuntu-ийн apt-ийн хуучин age (1.1) `age1pq1`-ийг танихгүй. Тайлахдаа ч age 1.3+ хэрэгтэй.

2. **GitHub → Settings → Environments → New environment** `backup`. «Deployment branches»-д зөвхөн `main`.
3. Тэр environment-д:
   - Variable `BACKUP_AGE_RECIPIENT` = `age1...` (нийтийн түлхүүр)
   - Secret `BACKUP_DATABASE_URI` = prod Supabase-ийн **Session pooler** хаяг (Connect → Session pooler,
     порт 5432). Transaction pooler (6543) `pg_dump`-д тохирохгүй; шууд холболт IPv6 тул GitHub-ийн runner хүрэхгүй.
   - Secret `BACKUP_DATABASE_CA_CERT` (сонголт, зөвлөж байна) = Supabase-ийн SSL гэрчилгээ (`verify-full` болно)
4. Медиа (сонголт): Variable `BACKUP_S3_BUCKET` (`media`), `BACKUP_S3_REGION`; Secret `BACKUP_S3_ENDPOINT`,
   `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY`. Supabase-ийн S3 түлхүүр бичих эрхтэй тул
   зөвхөн энэ environment-д хадгална; хэрэггүй бол медиаг алгасаж болно.
5. Actions → «Нөөц» → **Run workflow** → ногоон болж, `backup-N` artifact гарсныг шалгана.

## Сэргээх (ослын үед)

```bash
# 1. Actions → «Нөөц» → сүүлийн амжилттай ажиллагаа → backup-N-ийг татаж задлах (age 1.3+)
age -d -i portfolio-backup.key backup.tar.age | tar -xf -      # db.dump, manifest.txt, media/
# 2. Шинэ (хоосон) Supabase төслийн Session pooler хаяг руу
TARGET_DATABASE_URI='postgres://...' scripts/backup/restore-check.sh .
# 3. Медиаг bucket руу буцаах (байгаа бол)
aws --endpoint-url "$S3_ENDPOINT" s3 sync media "s3://media"
```

`restore-check.sh` нь зөвхөн хоосон DB-д сэргээнэ (хүснэгттэй DB-д хүрэхгүй). Дараа нь Vercel-ийн
`DATABASE_URI`-г шинэ төсөл рүү сольж, redeploy хийнэ.

## Сард нэг удаа

Сүүлийн artifact-ийг татаж, дээрх 1-р алхмаар **өөрийн түлхүүрээр** тайлж үзнэ (түлхүүр ажиллаж
байгааг баталгаажуулна). Сэргээлтийг өөрөө автомат шалгадаг.

## Анхаарах

- GitHub нийтийн репод 60 хоног commit ороогүй бол хуваарьт workflow-г түр унтраадаг: Actions-аас дахин асаана.
- Хуваарьт workflow амжилтгүй болбол GitHub имэйлээр мэдэгдэнэ (Settings → Notifications → Actions).
