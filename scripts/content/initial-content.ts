/**
 * Сайтын анхны агуулга: 9 төсөл ба «Миний тухай» хуудас (2026-12-30-ны ноорог).
 * `pnpm import:content` эдгээрийг НООРОГ болгон оруулна; зураг, нийтлэхийг админд хийнэ.
 * Энэ файл зөвхөн анхны импортод: дараагийн засварыг админд хийнэ (энд засаад дахин ажиллуулахад
 * байгаа төслийг шинэчлэхгүй, алгасна).
 */

export type CategorySlug = 'system' | 'map' | 'game' | 'content'

export type ProjectStatus =
  'idea' | 'in-development' | 'prototype' | 'in-use' | 'publishing' | 'paused' | 'archived'

export type InitialProject = {
  slug: string
  category: CategorySlug
  status: ProjectStatus
  /** YYYY-MM */
  periodStart: string
  order: number
  featured: boolean
  stack: string[]
  otherLinks?: { label: string; url: string }[]
  mn: {
    title: string
    summary: string
    role: string
    brief: { audience: string; solved: string; myPart: string }
    problem: string
    solution: string
    features: { title: string; text: string }[]
    architecture?: string
    results?: { value: string; label: string }[]
    lessons?: string
  }
  en: { title: string; summary: string }
}

export const INITIAL_PROJECTS: InitialProject[] = [
  {
    slug: 'nomada',
    category: 'system',
    status: 'in-development',
    periodStart: '2026-12',
    order: 1,
    featured: false,
    stack: ['Java', 'Kafka', 'ClickHouse', 'Netty', 'NestJS', 'PostgreSQL', 'Next.js', 'MapLibre'],
    mn: {
      title: 'Nomada',
      summary: 'Тээврийн хэрэгслийн GPS хяналтын олон байгууллагын SaaS платформ',
      role: 'Архитектур, бүрэн стек хөгжүүлэлт',
      brief: {
        audience: 'Тээврийн компани, флотын менежер',
        solved: 'Олон мянган машины байршил, хурд, сэрэмжлүүлгийг нэг дор, бодит цагт хянах',
        myPart: 'Архитектур, баримт бичиг, бүрэн стек',
      },
      problem:
        'Тээврийн компаниуд машинаа өөр өөр GPS системээр хянадаг тул мэдээлэл тархай, ачаалал ихсэхэд удаашралтай байдаг. Олон байгууллагад нэг платформоор үйлчилж, 20 000 машинаас 100 000 хүртэл өсөхөд тогтвортой ажиллах систем хэрэгтэй байлаа.',
      solution:
        'Төхөөрөмжөөс ирэх өгөгдлийг Java gateway хүлээн авч Kafka-гаар урсгаж, ClickHouse-д хадгална. Байгууллага бүрийн өгөгдлийг Postgres-ийн мөрийн түвшний хамгаалалтаар (RLS) тусгаарлана. Вэб нь Next.js, газрын зураг нь MapLibre, гар утасны апп нь Expo.',
      features: [
        {
          title: 'Бодит цагийн байршил',
          text: 'Машин бүрийн байршил, хурдыг газрын зураг дээр шууд харуулна.',
        },
        {
          title: 'Олон байгууллага',
          text: 'Байгууллага бүр зөвхөн өөрийн машин, хэрэглэгчээ харна.',
        },
        {
          title: 'Тайлан, сэрэмжлүүлэг',
          text: 'Хурд хэтэрсэн, бүсээс гарсан зэргийг мэдэгдэж, тайлан гаргана.',
        },
        { title: 'Өсөх чадвар', text: '20 000 машинаас 100 000 хүртэл өргөжихөөр төлөвлөсөн.' },
      ],
      architecture:
        'GPS төхөөрөмж → Java/Netty gateway → Kafka → Kafka Streams → ClickHouse (түүх), Valkey (сүүлийн байршил). NestJS API нь Postgres/PostGIS-ээс байгууллага, хэрэглэгчийн мэдээлэл авна. Centrifugo вэб, апп руу шууд түлхэнэ. Нэвтрэлт нь Keycloak.',
    },
    en: { title: 'Nomada', summary: 'Multi-tenant SaaS platform for GPS vehicle tracking' },
  },
  {
    slug: 'retail-system',
    category: 'system',
    status: 'in-use',
    periodStart: '2026-12',
    order: 2,
    featured: true,
    stack: ['Next.js', 'Supabase', 'Vercel', 'TypeScript', 'PostgreSQL', 'GitHub Actions'],
    mn: {
      title: 'Нэгдсэн удирдлагын систем',
      summary:
        'Олон салбартай худалдааны байгууллагын бараа, үлдэгдэл, борлуулалтын нэгдсэн удирдлага',
      role: 'Бүтээгдэхүүний төлөвлөлт, бүрэн стек хөгжүүлэлт',
      brief: {
        audience: 'Олон салбартай дэлгүүр, үйлчилгээний байгууллагын удирдлага',
        solved: 'Салбар бүрийн бараа, үлдэгдэл, борлуулалтыг нэг самбараас харж удирдах',
        myPart: 'Төлөвлөлт, өгөгдлийн сан, бүрэн стек',
      },
      problem:
        'Олон салбартай байгууллагууд бараа, үлдэгдэл, борлуулалтаа салбар бүрт тусад нь, ихэвчлэн Excel-ээр хөтөлдөг. Удирдлага нийт байдлыг нэг дороос харах, ажилтан бүрт зөвхөн хэрэгтэй эрхийг нь өгөх боломжгүй байсан.',
      solution:
        'Байгууллага, салбар, бараа, эрхийг нэг системд нэгтгэсэн вэб апп. Байгууллага бүр өөрийн лого, өнгөтэй бүртгэгдэж, өгөгдлөө Excel импорт эсвэл гараар оруулна. Supabase, Vercel-ийн үнэгүй багцад багтахаар ачаалал, татан авалтыг бага байлгаж бүтээсэн.',
      features: [
        {
          title: 'Салбар ба эрх',
          text: 'Удирдлага, менежер, админ, худалдагч тус бүр өөрийн эрхтэй.',
        },
        {
          title: 'Бараа, үлдэгдэл',
          text: 'Салбар бүрийн үлдэгдлийг хөтөлж, дуусах дөхсөнийг сануулна.',
        },
        {
          title: 'Excel импорт',
          text: 'Алдаатай мөрийг газар дээр нь засаж, давхардлыг тайлбарлана.',
        },
        {
          title: 'Нэгдсэн самбар',
          text: 'Борлуулалт, салбарын эрэмбэ, газрын зураг, шилдэг 10 бараа минут тутам шинэчлэгдэнэ.',
        },
        { title: 'Кассчны нэвтрэлт', text: 'Кассчин нэр, PIN кодоор хурдан нэвтэрнэ.' },
      ],
      architecture:
        'Next.js (Vercel) хөтчөөс Supabase руу мөрийн түвшний хамгаалалттай (RLS) шууд хандана; хайлт зөвхөн хэрэгтэй баганыг авч, кэшлэнэ. main-д нэгтгэсэн migration GitHub-аар дамжин Supabase-д автоматаар орно.',
      results: [
        {
          value: '≈0,3 сек',
          label: '50 салбар, 1 жилийн борлуулалттай самбарын хариу (туршилтын өгөгдөл)',
        },
      ],
      lessons:
        'Migration-тай PR-ийг нэг нэгээр нь нэгтгэх хэрэгтэй: хоёр deploy зэрэг ажиллахад нэг нь алдаа өгч, өгөгдлийн санд орсон эсэхийг тусад нь шалгах болсон.',
    },
    en: {
      title: 'Unified Retail Management System',
      summary: 'Products, stock and sales in one place for multi-branch retailers',
    },
  },
  {
    slug: 'transport-app',
    category: 'system',
    status: 'in-development',
    periodStart: '2026-10',
    order: 3,
    featured: false,
    stack: ['Next.js', 'Supabase', 'shadcn/ui', 'Edge Functions', 'pg_cron'],
    mn: {
      title: 'Тээврийн удирдлагын апп',
      summary:
        'Тээврийн хэрэгслийн хурд, GPS, гаалийн мэдээллийг нэгтгэж өдөр тутмын тайлан гаргадаг вэб апп',
      role: 'Бүрэн стек хөгжүүлэлт',
      brief: {
        audience: 'Тээврийн хяналтын ажилтан, удирдлага',
        solved:
          'Тархай байгаа GPS, хурд, гаалийн мэдээллийг өдөр бүр автоматаар нэг тайланд нэгтгэх',
        myPart: 'Өгөгдлийн импорт, тайлан, автомат татан авалт',
      },
      problem:
        'Хурдны зөрчил, GPS-ийн өгөгдөл, гаалийн мэдүүлэг өөр өөр системд байсан тул өдөр тутмын тайланг гараар, Excel-ээр бэлддэг байсан. Энэ нь цаг их авч, алдаа гаргадаг байлаа.',
      solution:
        'Excel файл болон гадаад системийн API-аас өгөгдлийг Supabase-д цуглуулж, монгол интерфейстэй хүснэгт, график, тайлангаар харуулдаг вэб апп. Өмнөх өдрийн мэдээллийг өглөө бүр 06:00-д автоматаар татна.',
      features: [
        {
          title: 'Өдөр тутмын тайлан',
          text: 'Нэг товчоор өдрийн тайлан, хурдны зөрчлийн хүснэгт гаргана.',
        },
        { title: 'Хурдны өгөгдлийн импорт', text: 'Excel файлаас хурдны өгөгдөл оруулж шинжилнэ.' },
        {
          title: 'GPS алдаа илрүүлэх',
          text: 'Боломжгүй огцом үсрэлттэй уншилтыг автоматаар ялгана.',
        },
        { title: 'Автомат татан авалт', text: 'Өглөө бүр өмнөх өдрийн мэдээллийг өөрөө татна.' },
        { title: 'Хүснэгт, график', text: 'Шүүж, эрэмбэлдэг интерактив хүснэгт, график.' },
      ],
      architecture:
        'Next.js вэб, Supabase өгөгдлийн сан. Гадаад API-аас өгөгдөл татах ажлыг Supabase Edge Function болон Cron (pg_cron, pg_net) гүйцэтгэнэ; үнэгүй багцад багтаасан.',
    },
    en: {
      title: 'Transport Management App',
      summary: 'Web app that combines vehicle speed, GPS and customs data into daily reports',
    },
  },
  {
    slug: 'mongolia-map',
    category: 'map',
    status: 'in-use',
    periodStart: '2026-12',
    order: 4,
    featured: true,
    stack: ['MapLibre', 'PMTiles', 'Planetiler', 'OSRM', 'OpenStreetMap', 'Docker', 'Python'],
    mn: {
      title: 'Монголын газрын зураг',
      summary: 'Аппуудын суурь болох өөрийн газрын зураг: рельеф, зам, хайлт, маршрут',
      role: 'Өгөгдөл боловсруулалт, газрын зургийн хэв маяг, вэб хөгжүүлэлт',
      brief: {
        audience: 'Монгол хэрэглэгчтэй вэб, гар утасны аппууд',
        solved: 'Гадны үйлчилгээнээс хамааралгүй, монгол нэртэй, офлайн ажилладаг суурь зураг',
        myPart: 'Өгөгдөл цуглуулах, тайл бүтээх, хэв маяг, хайлт, маршрут',
      },
      problem:
        'Гадны газрын зургийн үйлчилгээ үнэтэй, монгол нэр дутуу, хөдөөгийн шороон зам, даваа бараг харагддаггүй. Монголын зарим нээлттэй өгөгдлийг арилжааны зорилгоор ашиглаж болдоггүй.',
      solution:
        'OpenStreetMap болон нээлттэй (CC0) хилийн өгөгдлөөс Planetiler-ээр бүх улсын нэг PMTiles файл бүтээж, MapLibre-ээр харуулдаг. Монгол нэрийг түрүүлж харуулна. Тусдаа тайлын сервер шаардахгүй, офлайн ч ажиллана.',
      features: [
        { title: 'Монгол нэр, шинэ хил', text: '2024 оны аймаг, сум, баг, хорооны хилтэй.' },
        { title: 'Рельеф', text: 'Уулын сүүдэрлэлт, өндрийн шугам, 3D харагдац.' },
        { title: 'Замын хучилт', text: 'Хатуу хучилттай, шороон замыг ялгаж харуулна.' },
        { title: 'Хайлт', text: 'Газрын нэрээр хайж, газрын зураг дээр тэмдэглэнэ.' },
        {
          title: 'Маршрут',
          text: 'Эхлэл, төгсгөл, 8 хүртэл завсрын цэгтэй, хэсэг бүрийн км, хугацаатай.',
        },
        {
          title: 'Шөнийн горим, шинэчлэх товч',
          text: 'Нэг товчоор OSM-ийн шинэ өгөгдлөөр дахин бүтээнэ.',
        },
      ],
      architecture:
        'OSM өгөгдөл → Planetiler (OpenMapTiles схем, z0–14) → нэг PMTiles файл (≈117 MB). Рельеф, даваа, замын хучилт тусдаа давхарга. Маршрутыг Docker дотор OSRM тооцно. MapLibre хэв маяг монгол нэрийг эхэнд тавина.',
      results: [
        { value: '125 205', label: 'Боловсруулсан замын шугам (OSM, 2026.12)' },
        { value: '408', label: 'Газрын зураг дээрх даваа, хөтөл' },
        { value: '≈117 MB', label: 'Бүх улсын суурь зураг нэг файлд' },
      ],
    },
    en: {
      title: 'Mongolia Basemap',
      summary: 'Our own Mongolia basemap for apps: relief, roads, search and routing',
    },
  },
  {
    slug: 'trap-mail',
    category: 'game',
    status: 'prototype',
    periodStart: '2026-12',
    order: 5,
    featured: false,
    stack: ['Next.js', 'TypeScript', 'PWA', 'Canvas', 'Supabase'],
    mn: {
      title: 'Урхин захидал',
      summary: 'Урхитай түвшингээ зохиож, найздаа холбоосоор илгээдэг PWA тааврын тоглоом',
      role: 'Тоглоомын дизайн, бүрэн стек хөгжүүлэлт',
      brief: {
        audience: 'Найзуудтайгаа богино тааврын тоглоом тоглох дуртай хүмүүс',
        solved: 'Апп суулгахгүйгээр найздаа холбоосоор сорилт илгээж тоглуулах',
        myPart: 'Тоглоомын дүрэм, хөдөлгүүр, түвшин зохиогч, вэб',
      },
      problem:
        'Ихэнх гар утасны тоглоом татаж суулгах, бүртгэл үүсгэхийг шаарддаг. Энэ нь найздаа хурдан сорилт илгээж, хамт тоглоход саад болдог.',
      solution:
        'Тоглогч 7×9 талбайд урхи байрлуулж түвшин зохиоод, богино кодоор найздаа илгээнэ. Найз нь 3 оролдлогоор давах ёстой. Зохиогч өөрийн түвшнийг заавал давсан байх тул шийдэлгүй түвшин гарахгүй. PWA тул хөтчөөс шууд тоглоно.',
      features: [
        { title: 'Түвшин зохиогч', text: '10 онооны төсөвт 6 хүртэл урхи байрлуулна.' },
        { title: 'Шийдэл шалгагч', text: 'Давж болохгүй түвшинг илгээхээс сэргийлнэ.' },
        { title: 'Холбоосоор хуваалцах', text: '6 тэмдэгттэй богино кодоор түвшин илгээнэ.' },
        { title: 'Хариу урхи', text: 'Давсан түвшиндээ хариу сорилт буцааж илгээнэ.' },
        { title: 'Бүртгэлгүй тоглох', text: 'Зочноор шууд эхэлнэ.' },
      ],
      architecture:
        'Тоглоомын хөдөлгүүр TypeScript дээр, автомат тестээр шалгагдсан. Сервер түвшнийг дахин шалгаж хадгална. Supabase-д мөрийн түвшний хамгаалалт (RLS), нэргүй нэвтрэлт ашиглана.',
      results: [
        { value: '8', label: 'Прототипийн бэлэн түвшин' },
        { value: '28', label: 'Тоглоомын хөдөлгүүрийн автомат тест' },
      ],
    },
    en: {
      title: 'Trap Mail',
      summary: 'A PWA puzzle game: build a level full of traps and send it to a friend by link',
    },
  },
  {
    slug: 'little-explorers',
    category: 'content',
    status: 'publishing',
    periodStart: '2026-12',
    order: 6,
    featured: true,
    stack: ['SVG зураг', 'Python', 'Кодоор анимэшн', 'ElevenLabs', 'YouTube'],
    otherLinks: [
      { label: 'YouTube', url: 'https://www.youtube.com/@LittleExplorersMN' },
      { label: 'Facebook', url: 'https://www.facebook.com/LittleExplorersMN' },
    ],
    mn: {
      title: 'Бяцхан судлаачид',
      summary: 'Цэцэрлэг, бага ангийн хүүхдэд зориулсан ном ба анимэшн цуврал',
      role: 'Зохиол, зураг, анимэшн',
      brief: {
        audience: '3–10 насны хүүхэд, эцэг эх, багш',
        solved:
          'Аюулгүй байдал, эрүүл зуршлыг хүүхдэд ойлгомжтой монгол хэлээр, хөгжилтэй түүхээр заах',
        myPart: 'Зохиол, баатрын дизайн, ном, анимэшн',
      },
      problem:
        'Монгол хэл дээрх, хүүхдэд зориулсан чанартай контент цөөн. Ялангуяа замын хөдөлгөөн, аюулгүй байдал, эрүүл зуршлын тухай хүүхэд ойлгох энгийн хэлтэй ном, анимэшн бараг байдаггүй.',
      solution:
        'Гэгээ, Ялгуун, Эрдэм, Гэгээн, Аялгуу болон гөлөг Банхаа зэрэг байнгын баатруудтай ном, анимэшн цуврал. Номын SVG зургийг кодоор хөдөлгөж анги болгодог тул нэг бүтээлээс ном ба видео хоёулаа гарна. Энгийн монгол хэл, зөв харьцаа, өнгөний зохицолд онцгой анхаардаг.',
      features: [
        {
          title: 'Ном',
          text: 'Цэцэрлэгийн «Банхаа замд гарлаа» (28 хуудас), 1–5 ангийн «Замын баатар» (48 хуудас).',
        },
        { title: 'Анимэшн анги', text: 'Номын хуудсыг хөдөлгөж, хадмал, хөгжим, дуу оруулна.' },
        { title: 'Байнгын баатрууд', text: 'Нэг гэр бүлийн үеэл хүүхдүүд, өвөө, эмээ, гөлөг.' },
        { title: 'Жилийн төлөвлөгөө', text: '2027 оны 48 ангийн зохиол бэлэн.' },
        { title: 'Сошиалд нийтлэх', text: 'YouTube, Facebook-т тогтмол гаргана.' },
      ],
      architecture:
        'Ном бүрийн хуудас SVG-ээр зурагдаж, Python скрипт PDF ном болон MP4 анги гаргана. Дүрс, өрөө, текстийг шалгагч скриптүүд хүний нүүр халхлагдсан, хүрээнээс гарсан алдааг рендерээс өмнө илрүүлнэ. Өгүүлэгчийн дууг ElevenLabs-аар үүсгэнэ.',
      results: [
        { value: '2', label: 'Хэвлэлд бэлэн ном (28 ба 48 хуудас)' },
        { value: '48', label: '2027 оны ангийн бэлэн зохиол' },
      ],
      lessons:
        'Шийдвэрээ бүгдийг нь эхлээд гаргаад, дараа нь нэг удаа рендерлэх нь давтан ажлыг багасгадаг.',
    },
    en: {
      title: 'Little Explorers',
      summary: 'Picture books and an animated series for kindergarten and primary-school children',
    },
  },
  {
    slug: 'driver-handbook',
    category: 'content',
    status: 'in-development',
    periodStart: '2026-12',
    order: 7,
    featured: false,
    stack: ['Хуулийн эх сурвалж', 'Python', 'WeasyPrint', 'PDF', 'PWA'],
    mn: {
      title: 'Жолоочийн гарын авлага',
      summary: 'Жолооч нарт зориулсан, өдөр тутмын энгийн монгол хэлээр бичсэн 5 боть гарын авлага',
      role: 'Судалгаа, бичвэр, номын дизайн, вэб хувилбар',
      brief: {
        audience: 'Жолооч нар',
        solved: 'Хууль, дүрмийг нэг дор, ойлгомжтой энгийн хэлээр',
        myPart: 'Эх сурвалжийн судалгаа, бичвэр, зураг, эх бэлтгэл',
      },
      problem:
        'Замын хөдөлгөөний хууль, дүрэм олон баримт бичигт тархсан, хуулийн хэллэгээр бичигдсэн. Иймээс жолооч нар уншиж ойлгоход хэцүү, хэрэгтэй хэсгээ олоход удаан.',
      solution:
        'Зөвхөн албан ёсны хууль эрх зүйн баримт бичгийг эх сурвалж болгож, 5 боть (С, М, З, А, АА) бэлдсэн. Энгийн ярианы хэлтэй, өнгөт A5 хэлбэртэй, баатар дүрүүдтэй. Номын эхээс утсан дээр унших вэб хувилбар автоматаар үүсдэг.',
      features: [
        { title: '5 боть', text: 'Боть бүр өөрийн өнгө, сэдэвтэй.' },
        {
          title: 'Хуулийн эх сурвалжтай',
          text: 'Заалт бүр албан ёсны баримт бичигт тулгуурласан.',
        },
        { title: 'Баатар дүрүүд', text: 'Ботгоо, Хурц, Хөтөч зэрэг маскот уншигчийг хөтөлнө.' },
        { title: 'Вэб хувилбар', text: 'Хэсэг бүрийг кодоор нь утсан дээр нээж, сорил бөглөнө.' },
      ],
      architecture:
        'Номын нэг эх бичвэрээс Python скрипт WeasyPrint-ээр PDF боть, мөн вэб хувилбарыг үүсгэдэг тул хоёр хувилбар үргэлж ижил байна.',
      results: [
        { value: '268', label: '5 ботийн нийт хуудас' },
        { value: '78', label: 'С ботийн вэб хувилбарын хэсэг' },
      ],
    },
    en: {
      title: "Driver's Handbook",
      summary: "A five-volume driver's handbook written in plain, everyday Mongolian",
    },
  },
  {
    slug: 'shagain-ayan',
    category: 'game',
    status: 'paused',
    periodStart: '2026-12',
    order: 8,
    featured: false,
    stack: ['Expo', 'React Native', 'Skia', 'Supabase'],
    mn: {
      title: 'Шагайн аян',
      summary:
        'Монгол шагайн наадамд суурилсан, ганцаараа болон найзуудтайгаа тоглох гар утасны тоглоом',
      role: 'Тоглоомын санаа, дизайн',
      brief: {
        audience: 'Хүүхэд, залуус, монгол уламжлалт тоглоомд дуртай хүмүүс',
        solved: 'Шагайн наадмыг утсан дээр шинэ, хөгжилтэй хэлбэрээр тоглуулах',
        myPart: 'Тоглоомын дүрэм, горим, дизайны баримт бичиг',
      },
      problem:
        'Шагайн наадам айл бүрт танил ч гар утсанд орчин үеийн, сонирхолтой хэлбэрээр тоглох боломж бараг байхгүй. Залуу үе уламжлалт тоглоомоос холдож байна.',
      solution:
        'Ганцаараа тоглох 5 бүсийн аян, ботууд, өдөр бүрийн сорилт, найзуудтайгаа ээлжээр эсвэл холбоосоор тоглох горимтой 2D тоглоом. Нэг тоглолт 2–3 минут, хөнгөн стратегитэй. Одоогоор дизайны шатандаа түр зогссон.',
      features: [
        { title: '5 бүсийн аян', text: 'Ганцаараа ахиж, бүс бүрт шинэ өрсөлдөгчтэй тулна.' },
        { title: 'Ботууд', text: 'Хүн хүлээлгүйгээр компьютертэй тоглоно.' },
        { title: 'Өдрийн сорилт', text: 'Өдөр бүр шинэ даалгавар.' },
        { title: 'Найзуудтай', text: 'Нэг утсаар ээлжилж эсвэл холбоосоор тоглоно.' },
      ],
    },
    en: {
      title: 'Shagai Journey',
      summary: 'A mobile game built on traditional Mongolian shagai (ankle-bone) games',
    },
  },
  {
    slug: 'palette-hunt',
    category: 'game',
    status: 'idea',
    periodStart: '2026-12',
    order: 9,
    featured: false,
    stack: ['Next.js', 'PWA', 'Camera API', 'Canvas'],
    mn: {
      title: 'Өнгө агнуур',
      summary: 'Утасны камераар эргэн тойрондоо өгөгдсөн өнгийг хайж олдог PWA тоглоом',
      role: 'Тоглоомын санаа, дизайн',
      brief: {
        audience: 'Хүүхэд, гэр бүл, гадуур тоглох дуртай хүмүүс',
        solved: 'Утасны тоглоомыг эргэн тойрныхоо бодит орчинтой холбох',
        myPart: 'Тоглоомын дүрэм, нууцлалын шийдэл, дизайн',
      },
      problem:
        'Ихэнх утасны тоглоом хүнийг зөвхөн дэлгэц рүү харуулдаг. Эргэн тойрныхоо зүйлсийг ажиглуулж, хөдөлгөөнд оруулдаг энгийн тоглоом цөөн.',
      solution:
        'Тоглоом нэг өнгө өгөхөд тоглогч камераа эргэн тойрныхоо зүйлс рүү чиглүүлж, хамгийн ойр өнгийг олно. Камерын дүрсийг хадгалахгүй, зөвхөн утсан дээр боловсруулна. PWA тул суулгахгүйгээр хөтчөөс тоглоно.',
      features: [
        { title: 'Шууд камераар тааруулах', text: 'Өнгө хэр ойр байгааг тэр дор нь харуулна.' },
        { title: 'Зураг хадгалахгүй', text: 'Камерын дүрс утаснаас гарахгүй.' },
        { title: 'Суулгахгүй тоглох', text: 'Холбоосоор нээгээд шууд эхэлнэ.' },
      ],
    },
    en: {
      title: 'Palette Hunt',
      summary: 'A PWA game where you hunt for colours around you with your phone camera',
    },
  },
]

type Link = { label: string; href: string }
type NowItem = { label: string; text: string }

export type AboutLocale = {
  title: string
  hero: { eyebrow: string; title: string; text: string; primary: Link; secondary: Link }
  build: { heading: string; items: NowItem[] }
  tech: { heading: string; items: NowItem[] }
  cta: { heading: string; text: string; link: Link }
}

/** «Миний тухай» (/about). Замнал (ажил, боловсрол)-ыг та админд нэмнэ. */
export const ABOUT_PAGE: { slug: 'about'; mn: AboutLocale; en: AboutLocale } = {
  slug: 'about',
  mn: {
    title: 'Миний тухай',
    hero: {
      eyebrow: 'Миний тухай',
      title: 'Бодит асуудлыг *код*, *газрын зураг*, *түүхээр* шийддэг.',
      text: 'Би Чука, Улаанбаатарт ажилладаг хөгжүүлэгч. Систем, газрын зураг, тоглоом, номыг санаанаас нь ашиглалтад хүртэл өөрөө бүтээдэг. Монгол хэрэглэгч, монгол хэлд яг тохирсон шийдэл хийх дуртай.',
      primary: { label: 'Холбогдох', href: '/contact' },
      secondary: { label: 'Төслүүд үзэх', href: '/work' },
    },
    build: {
      heading: 'Юу хийдэг вэ',
      items: [
        { label: 'Систем', text: 'Байгууллагын удирдлага, хяналт, SaaS платформ' },
        { label: 'Газрын зураг', text: 'Монгол нутгийн суурь зураг, маршрут, хайлт' },
        { label: 'Тоглоом', text: 'Утсанд тоглох, уламжлалт ба шинэ санаатай тоглоом' },
        { label: 'Ном, контент', text: 'Хүүхдийн ном, анимэшн, жолоочийн гарын авлага' },
      ],
    },
    tech: {
      heading: 'Технологи',
      items: [
        { label: 'Frontend', text: 'Next.js · React · TypeScript · Tailwind CSS' },
        { label: 'Backend, өгөгдөл', text: 'Supabase · Postgres · NestJS · Kafka · ClickHouse' },
        { label: 'Газрын зураг', text: 'MapLibre · PMTiles · Planetiler · OSRM' },
        { label: 'Хэрэгсэл', text: 'Docker · Git · Vercel · Claude Code' },
      ],
    },
    cta: {
      heading: 'Хамтдаа ажиллах уу?',
      text: 'Санаа, хэрэгцээгээ товч бичээрэй, хамтдаа шийдлээ тодорхойлъё.',
      link: { label: 'Төсөл ярилцах', href: '/contact' },
    },
  },
  en: {
    title: 'About',
    hero: {
      eyebrow: 'About',
      title: 'I solve real problems with *code*, *maps* and *stories*.',
      text: "I'm Chuka, a developer based in Ulaanbaatar. I build systems, maps, games and books myself, from the first idea to production, with special care for Mongolian users and the Mongolian language.",
      primary: { label: 'Get in touch', href: '/contact' },
      secondary: { label: 'See projects', href: '/work' },
    },
    build: {
      heading: 'What I build',
      items: [
        { label: 'Systems', text: 'Management, monitoring and SaaS platforms' },
        { label: 'Maps', text: 'A Mongolia basemap, routing and search' },
        { label: 'Games', text: 'Phone games built on traditional and new ideas' },
        { label: 'Books & content', text: "Children's books, animation, a driver's handbook" },
      ],
    },
    tech: {
      heading: 'Technology',
      items: [
        { label: 'Frontend', text: 'Next.js · React · TypeScript · Tailwind CSS' },
        { label: 'Backend & data', text: 'Supabase · Postgres · NestJS · Kafka · ClickHouse' },
        { label: 'Maps', text: 'MapLibre · PMTiles · Planetiler · OSRM' },
        { label: 'Tools', text: 'Docker · Git · Vercel · Claude Code' },
      ],
    },
    cta: {
      heading: 'Shall we work together?',
      text: "Tell me briefly what you need and we'll shape the solution together.",
      link: { label: 'Discuss a project', href: '/contact' },
    },
  },
}
