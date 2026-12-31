import { isLocale } from '@/lib/pagePaths'
import { buildSearchIndex } from '@/lib/searchIndex'

/**
 * Хайлтын индекс (JSON, хэдэн KB). Build үед static, агуулга өөрчлөгдөхөд tag-аар (эсвэл өдөрт
 * нэг) шинэчлэгдэнэ. Хуудас ачаалахад татагдахгүй: хэрэглэгч хайлтыг нээх үед л.
 */
export const revalidate = 86400

export const generateStaticParams = () => [{ locale: 'mn' }, { locale: 'en' }]

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) return new Response('Not found', { status: 404 })
  let body = { v: 1, items: [] } as Awaited<ReturnType<typeof buildSearchIndex>>
  try {
    body = await buildSearchIndex(locale)
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
  }
  return Response.json(body, {
    headers: {
      'X-Robots-Tag': 'noindex',
      'Content-Type': 'application/json; charset=utf-8',
    },
  })
}
