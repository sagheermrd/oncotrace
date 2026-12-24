'use client';

import { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';

import { useCreateSample } from '@/features/cases/api/use-create-samples';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type CreateSampleFormProps = {
  caseId: string;
};

export function CreateSampleForm({ caseId }: CreateSampleFormProps) {
  const [externalId, setExternalId] = useState('');
  const [sampleType, setSampleType] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const createSample = useCreateSample(caseId);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const normalizedExternalId = externalId.trim();
    const normalizedSampleType = sampleType.trim();

    if (!normalizedExternalId || !normalizedSampleType) {
      setValidationError('Both fields are required.');
      return;
    }

    if (normalizedExternalId.length > 255) {
      setValidationError('External sample ID must not exceed 255 characters.');
      return;
    }

    if (normalizedSampleType.length > 100) {
      setValidationError('Sample type must not exceed 100 characters.');
      return;
    }

    createSample.mutate(
      {
        externalId: normalizedExternalId,
        sampleType: normalizedSampleType,
      },
      {
        onSuccess: () => {
          setExternalId('');
          setSampleType('');
          setValidationError(null);
        },
      },
    );
  }

  const mutationError = createSample.error;
  const isConflict =
    mutationError instanceof Error &&
    mutationError.message.includes('(409)');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Plus size={17} />
          Register a sample
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="externalId"
                className="text-sm font-medium"
              >
                External sample ID
              </label>

              <input
                id="externalId"
                name="externalId"
                type="text"
                value={externalId}
                onChange={(event) => {
                  setExternalId(event.target.value);
                  setValidationError(null);
                  createSample.reset();
                }}
                maxLength={255}
                required
                placeholder="e.g. SAMPLE-001"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />

              <p className="text-xs text-muted-foreground">
                {externalId.length}/255 characters
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="sampleType"
                className="text-sm font-medium"
              >
                Sample type
              </label>

              <input
                id="sampleType"
                name="sampleType"
                type="text"
                value={sampleType}
                onChange={(event) => {
                  setSampleType(event.target.value);
                  setValidationError(null);
                  createSample.reset();
                }}
                maxLength={100}
                required
                placeholder="e.g. Tumor"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />

              <p className="text-xs text-muted-foreground">
                {sampleType.length}/100 characters
              </p>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-sm text-destructive">
              {validationError}
            </p>
          )}

          {createSample.isError && (
            <p role="alert" className="text-sm text-destructive">
              {isConflict
                ? 'A sample with this external ID may already exist in this case.'
                : 'Unable to register this sample. Please check your input and try again.'}
            </p>
          )}

          {createSample.isSuccess && (
            <p role="status" className="text-sm text-emerald-700">
              Sample registered successfully.
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={createSample.isPending}>
              {createSample.isPending ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Registering...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Register sample
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}