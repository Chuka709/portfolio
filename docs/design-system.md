# Дизайн систем (2-р шат)

Батлагдсан дизайны (Claude design) өнгө, үсэг, зай, бүрэлдэхүүн хэсэг, хөдөлгөөнийг кодонд оруулсан.
Хөгжүүлэлт ба Vercel preview дээр **`/design-system`** хуудсаас бүгдийг нэг дор үзнэ (үйлдвэрлэлд 404).

## Токен — `src/styles/tokens.css`

Бүх өнгө, хэмжээ, хөдөлгөөний цорын ганц эх сурвалж. Бүрэлдэхүүн хэсгийн CSS-д hex/rgb бичихгүй,
зөвхөн `var(--...)` — `tests/unit/design-tokens` шалгана.

| Бүлэг     | Токен                                                                                                    |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Өнгө      | `--bg --surface --card --line --line-strong --ink --muted --on-ink* --focus --danger`                    |
| Ангилал   | `--cat-{system,map,game,content}`, `-bg`, текстэнд `-text` (map, game, content бараан хувилбартай)       |
| Үсэг      | `--text-display` 40→96, `--text-h1` 40→72, `--text-h2` 28→44, `--text-h3` 20, `--text-lead`, `--text-xs` |
| Зай       | `--space-1..10` = 4, 8, 12, 16, 24, 32, 48, 64, 96, 144; `--section-y` 48→144                            |
| Layout    | `--max-w` 1280, `--gutter` 20/32/48, `--cols` 4/8/12 (`.grid`)                                           |
| Булан     | `--radius-pill` 999, `--radius-control` 10, `--radius-field`/`--radius-img` 12, `--radius-card` 16       |
| Хөдөлгөөн | `--dur-fast` 150, `--dur-base` 250, `--dur-page` 400, `--dur-slow` 600, `--ease-out`                     |

Breakpoint: утас < 640 · tablet 640–1023 · desktop ≥ 1024 · header-ийн бүтэн цэс ≥ 1120 px.

**Тодрол:** текстийн хос бүр ≥ 4.5:1, хүрээ, фокус ≥ 3:1 — тест токен өөрчлөгдөх бүрт шалгана.
Дизайны ногоон (#1F7A4D) ба улаан (#D9412B) нь ангиллын дэвсгэр дээр текст болоход 4.4:1, 3.5:1 байсан тул
текстэнд бараан хувилбар (`--cat-map-text`, `--cat-game-text`) нэмсэн. Админ ангиллын өнгийг солиход ч
4.5:1-ээс доош бол Payload хадгалахгүй.

## Бүрэлдэхүүн хэсэг — `src/components`

| Нэр              | Файл                                              | JS                               |
| ---------------- | ------------------------------------------------- | -------------------------------- |
| Header           | `site/Header.tsx` (+ `MenuToggle`)                | зөвхөн цэсний товч               |
| Footer           | `site/Footer.tsx` (+ `MotionToggle`, `CopyEmail`) | 2 жижиг товч                     |
| Button           | `ui/Button.tsx`                                   | —                                |
| Ангиллын chip    | `ui/CategoryChip.tsx`                             | —                                |
| Шүүлтүүр         | `ui/FilterGroup.tsx`                              | client (JS-гүй ч бүгд харагдана) |
| Төслийн карт     | `ui/ProjectCard.tsx`                              | —                                |
| Индекс мөр       | `ui/IndexRow.tsx`                                 | —                                |
| Кейсийн мета     | `ui/CaseMeta.tsx`                                 | —                                |
| Зургийн слот     | `ui/ImageSlot.tsx`                                | — (`getImageProps`)              |
| Тэмдэглэлийн мөр | `ui/NoteRow.tsx`                                  | —                                |
| Маягтын талбар   | `ui/Field.tsx` (+ `CheckField`, `HoneypotField`)  | —                                |
| Төлөвийн шошго   | `ui/StatusLabel.tsx`                              | —                                |

Админы цэс, бүрдлийн шалгалт нь Payload админы хэсэг тул 3-р шатанд.

Дүрэм:

- Server Component анхдагч; client зөвхөн төлөвтэй жижиг хэсэгт. Бүх client хэсэг нийлээд ~6 KB (gzip).
- CMS-ээс ирсэн холбоос `safeHref()`-ээр (зөвхөн `/`, `#`, `https://`, `mailto:`), өнгө `safeHex()`-ээр
  шалгагдаж байж HTML/inline style-д орно.
- Зургийн слот харьцаа нь тогтсон (CLS 0), `sizes` заавал; LCP зурагт л `priority`.
- Товч, холбоос ≥ 44 px; фокусын хүрээ тод; ангиллыг өнгө + нэрээр.

## Хөдөлгөөн — `src/styles/motion.css`

Зөвхөн CSS, зөвхөн `transform`/`opacity`. `.rise`, `.rise-t` (LCP элементэд), `.reveal` (scroll, `animation-timeline: view()`),
`.lift`, хуудас хоорондын ба шүүлтүүрийн view transition.

«Хөдөлгөөн багасгах»: төхөөрөмжийн `prefers-reduced-motion` эсвэл footer-ийн сонголт
(`html[data-motion=reduce]`, localStorage). Layout-ийн жижиг inline скрипт сонголтыг эхний зурагдалтаас
өмнө сэргээнэ. Аль нь ч асаалттай бол бүх анимэшн, transition зогсоно.

## Хэмжээ (локал build, gzip)

| Хуудас                              | JS       | CSS    | Фонт (preload) |
| ----------------------------------- | -------- | ------ | -------------- |
| Нүүр                                | 134.5 KB | 2.6 KB | 2 файл, 87 KB  |
| /design-system (бүх бүрэлдэхүүнтэй) | 140.3 KB | 6.1 KB | 2 файл, 87 KB  |

Tailwind төлөвлөгөөнд байсан ч нэмээгүй: токен + CSS Modules хангалттай, сан нэмэгдэхгүй, CSS багасна.
