import { CaseDetail } from '@/features/cases/components/case-detail';

export default async function ResearchCaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;

  return <CaseDetail caseId={caseId} />;
}