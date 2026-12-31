import { renderOgCard } from '@/lib/og/card'
import { ogCardFor, ogStaticParams } from '@/lib/og/data'

/**
 * Хуваалцах зураг (PNG 1200×630). Build үед бүгдийг зурж static болгоно, шинэ агуулга ба
 * өөрчлөлт ISR-ээр (админы revalidate tag эсвэл өдөрт нэг). Зөвхөн нийтлэгдсэн агуулгаас.
 */
export const revalidate = 86400

export const generateStaticParams = ogStaticParams

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; path: string[] }> },
) {
  const { locale, path } = await params
  const card = await ogCardFor(locale, path)
  if (!card) return new Response('Not found', { status: 404 })
  return renderOgCard(card)
}
