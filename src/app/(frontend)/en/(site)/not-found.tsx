import { NotFoundView, notFoundMetadata } from '@/views/notFound'

export const metadata = notFoundMetadata('en')

export default function NotFound() {
  return <NotFoundView locale="en" />
}
