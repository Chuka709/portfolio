import { ContactView, contactMetadata } from '@/views/contact'

/** Static + ISR; маягт нь server action (хуудас static хэвээр). */
export const revalidate = 86400

export const generateMetadata = () => contactMetadata('en')

export default function ContactPage() {
  return <ContactView locale="en" />
}
