import { describe, expect, it } from 'vitest';

import { formatDate } from './format-date.js';

describe('formatDate', () => {
  it('formats a valid date consistently', () => {
    expect(formatDate('2026-12-04T10:00:00.000Z')).toBe('04 Dec 2026');
  });

  it('handles a missing date', () => {
    expect(formatDate(null)).toBe('Date unavailable');
    expect(formatDate(undefined)).toBe('Date unavailable');
  });

  it('handles an invalid date', () => {
    expect(formatDate('not-a-date')).toBe('Date unavailable');
  });
});
