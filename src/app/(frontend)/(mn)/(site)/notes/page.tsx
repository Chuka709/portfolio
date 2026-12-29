import { NotesView, notesMetadata } from '@/views/notes'

export const revalidate = 86400

export const generateMetadata = () => notesMetadata('mn')

export default function NotesPage() {
  return <NotesView locale="mn" />
}
