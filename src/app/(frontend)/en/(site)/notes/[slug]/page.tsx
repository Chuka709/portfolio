import { NoteView, noteMetadata, noteParams, type NoteParams } from '@/views/note'

export const revalidate = 86400

export const generateStaticParams = () => noteParams('en')

export const generateMetadata = ({ params }: { params: NoteParams }) => noteMetadata(params, 'en')

export default function NotePage({ params }: { params: NoteParams }) {
  return <NoteView params={params} locale="en" />
}
