/** sax@1.6 өөрийн төрлийн тодорхойлолтгүй тул хэрэглэж буй хэсгийг л зарлав. */
declare module 'sax' {
  export interface QualifiedAttribute {
    name: string
    value: string
    prefix: string
    local: string
    uri: string
  }
  export interface QualifiedTag {
    name: string
    prefix: string
    local: string
    uri: string
    attributes: Record<string, QualifiedAttribute>
    isSelfClosing: boolean
  }
  export interface SAXOptions {
    xmlns?: boolean
    strictEntities?: boolean
    position?: boolean
    trim?: boolean
    normalize?: boolean
    lowercase?: boolean
  }
  export interface SAXParser {
    onerror: (e: Error) => void
    onopentag: (node: QualifiedTag) => void
    onclosetag: (name: string) => void
    ontext: (text: string) => void
    oncdata: (text: string) => void
    write(chunk: string): SAXParser
    close(): SAXParser
  }
  export function parser(strict: boolean, options?: SAXOptions): SAXParser
  const sax: { parser: typeof parser }
  export default sax
}
