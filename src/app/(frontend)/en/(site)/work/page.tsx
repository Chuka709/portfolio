import { WorkView, workMetadata } from '@/views/work'

export const revalidate = 86400

export const generateMetadata = () => workMetadata('en')

export default function WorkPage() {
  return <WorkView locale="en" />
}
