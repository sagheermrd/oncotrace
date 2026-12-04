import createClient from 'openapi-fetch';
import type { paths } from './schema.js';
import { env } from '@/lib/env';

export const apiClient = createClient<paths>({
  baseUrl: new URL(env.apiBaseUrl).origin,
});
