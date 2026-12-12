import { Badge } from '@/components/ui/badge';

type SampleStatus = 'REGISTERED' | 'READY' | 'ARCHIVED';

export function SampleStatusBadge({
  status,
}: {
  status: SampleStatus;
}) {
  switch (status) {
    case 'REGISTERED':
      return (
        <Badge variant="secondary">
          Registered
        </Badge>
      );

    case 'READY':
      return (
        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">
          Ready
        </Badge>
      );

    case 'ARCHIVED':
      return (
        <Badge variant="outline">
          Archived
        </Badge>
      );
  }
}