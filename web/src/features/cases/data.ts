import type { ResearchCase, ResearchSample } from './types';

export const researchCases: ResearchCase[] = [
  {
    id: 'case-001',
    name: 'BRCA Research Cohort A',
    description:
      'Synthetic research cohort for exploring hereditary breast and ovarian cancer-related genomic evidence.',
    status: 'ACTIVE',
    sampleCount: 12,
    variantCount: 184,
    createdAt: '2026-11-18',
    updatedAt: '2026-12-02',
  },
  {
    id: 'case-002',
    name: 'Lung Cancer Research Set',
    description:
      'Synthetic research dataset for investigating genomic variation in lung cancer.',
    status: 'ACTIVE',
    sampleCount: 8,
    variantCount: 96,
    createdAt: '2026-11-12',
    updatedAt: '2026-12-01',
  },
  {
    id: 'case-003',
    name: 'Colorectal Study Group',
    description:
      'Synthetic research cohort for colorectal cancer variant annotation studies.',
    status: 'ARCHIVED',
    sampleCount: 5,
    variantCount: 63,
    createdAt: '2026-10-20',
    updatedAt: '2026-11-15',
  },
];

export const researchSamples: Record<string, ResearchSample[]> = {
  'case-001': [
    {
      id: 'sample-001',
      name: 'SAMPLE-BRCA-001',
      type: 'Tumor',
      status: 'COMPLETED',
    },
    {
      id: 'sample-002',
      name: 'SAMPLE-BRCA-002',
      type: 'Normal',
      status: 'REGISTERED',
    },
    {
      id: 'sample-003',
      name: 'SAMPLE-BRCA-003',
      type: 'Tumor',
      status: 'PROCESSING',
    },
  ],
  'case-002': [
    {
      id: 'sample-004',
      name: 'SAMPLE-LUNG-001',
      type: 'Tumor',
      status: 'COMPLETED',
    },
    {
      id: 'sample-005',
      name: 'SAMPLE-LUNG-002',
      type: 'Tumor',
      status: 'REGISTERED',
    },
  ],
  'case-003': [
    {
      id: 'sample-006',
      name: 'SAMPLE-CRC-001',
      type: 'Tumor',
      status: 'COMPLETED',
    },
  ],
};
