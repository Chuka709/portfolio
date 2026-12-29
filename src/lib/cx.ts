/** className-уудыг нэгтгэнэ (клиент бүрэлдэхүүнд lib/ui-гүйгээр импортлоход). */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
