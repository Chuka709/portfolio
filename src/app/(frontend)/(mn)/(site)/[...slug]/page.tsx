import { CmsPageView, cmsPageMetadata, cmsPageParams, type SlugParams } from '@/views/cmsPage'

export const revalidate = 86400

export const generateStaticParams = () => cmsPageParams('mn')

export const generateMetadata = ({ params }: { params: SlugParams }) =>
  cmsPageMetadata(params, 'mn')

export default function CmsPage({ params }: { params: SlugParams }) {
  return <CmsPageView params={params} locale="mn" />
}
