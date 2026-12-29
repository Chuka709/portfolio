import { NotesView, notesMetadata } from '@/views/notes'

export const revalidate = 86400

export const generateMetadata = () => notesMetadata('en')

export default function NotesPage() {
  return <NotesView locale="en" />
}
