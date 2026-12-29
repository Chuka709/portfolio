import { CaseView, caseMetadata, caseParams, type CaseParams } from '@/views/case'

export const revalidate = 86400

export const generateStaticParams = () => caseParams('en')

export const generateMetadata = ({ params }: { params: CaseParams }) => caseMetadata(params, 'en')

export default function CasePage({ params }: { params: CaseParams }) {
  return <CaseView params={params} locale="en" />
}
