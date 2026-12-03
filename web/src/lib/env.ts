const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
  'http://localhost:3000/api/v1';

export const env = {
  apiBaseUrl: apiBaseUrl.replace(/\/+$/, ''),
} as const;
