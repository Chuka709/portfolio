import { feedResponse } from '@/lib/feedRoute'

/** Тэмдэглэлийн RSS (en). Build үед static, тэмдэглэл нийтлэхэд tag-аар шинэчлэгдэнэ. */
export const revalidate = 86400
export const dynamic = 'force-static'

export const GET = () => feedResponse('en')
