import { NotFoundView, notFoundMetadata } from '@/views/notFound'

export const metadata = notFoundMetadata('mn')

export default function NotFound() {
  return <NotFoundView locale="mn" />
}
