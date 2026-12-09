import { AlertCircle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type LoadingStateProps = {
  label?: string;
};

export function LoadingState({
  label = 'Loading data',
}: LoadingStateProps) {
  return (
    <section
      className="space-y-3"
      aria-label={label}
      aria-busy="true"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="size-10 animate-pulse rounded-lg bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 animate-pulse rounded bg-muted" />
              <div className="h-3 w-72 max-w-full animate-pulse rounded bg-muted" />
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

type ErrorStateProps = {
  title: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
};

export function ErrorState({
  title,
  message,
  onRetry,
  isRetrying = false,
}: ErrorStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-3 p-6">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle size={18} />
          <h2 className="text-sm font-semibold">{title}</h2>
        </div>

        <p className="text-sm text-muted-foreground">{message}</p>

        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
          >
            <RefreshCw
              size={15}
              className={isRetrying ? 'animate-spin' : ''}
            />
            Try again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: React.ReactNode;
};

export function EmptyState({
  title,
  description,
  icon,
}: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
        {icon}
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}