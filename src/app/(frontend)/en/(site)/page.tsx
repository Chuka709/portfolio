import { HomeView, homeMetadata } from '@/views/home'

/** Static + ISR (24 цаг); CMS өөрчлөлт tag-аар шууд шинэчилнэ. */
export const revalidate = 86400

export const generateMetadata = () => homeMetadata('en')

export default function HomePage() {
  return <HomeView locale="en" />
}
