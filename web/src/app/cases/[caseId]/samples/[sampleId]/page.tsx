import { SampleDetail } from '@/features/samples/components/sample-detail';

export default async function SampleDetailPage({
  params,
}: {
  params: Promise<{
    caseId: string;
    sampleId: string;
  }>;
}) {
  const { caseId, sampleId } = await params;

  return (
    <SampleDetail
      caseId={caseId}
      sampleId={sampleId}
    />
  );
}