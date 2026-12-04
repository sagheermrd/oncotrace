export type ResearchCaseStatus = 'ACTIVE' | 'ARCHIVED';

export interface ResearchCase {
  id: string;
  name: string;
  description: string;
  status: ResearchCaseStatus;
  sampleCount: number;
  variantCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchSample {
  id: string;
  name: string;
  type: string;
  status: 'REGISTERED' | 'PROCESSING' | 'COMPLETED';
}
