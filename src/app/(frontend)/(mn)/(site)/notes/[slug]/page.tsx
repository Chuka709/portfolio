import { NoteView, noteMetadata, noteParams, type NoteParams } from '@/views/note'

export const revalidate = 86400

export const generateStaticParams = () => noteParams('mn')

export const generateMetadata = ({ params }: { params: NoteParams }) => noteMetadata(params, 'mn')

export default function NotePage({ params }: { params: NoteParams }) {
  return <NoteView params={params} locale="mn" />
}
