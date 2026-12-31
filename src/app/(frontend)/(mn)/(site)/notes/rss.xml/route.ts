import { feedResponse } from '@/lib/feedRoute'

/** Тэмдэглэлийн RSS (mn). Build үед static, тэмдэглэл нийтлэхэд tag-аар шинэчлэгдэнэ. */
export const revalidate = 86400
export const dynamic = 'force-static'

export const GET = () => feedResponse('mn')
