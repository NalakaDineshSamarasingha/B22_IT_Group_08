import { expect } from '@playwright/test';
import { ApiResult } from '../api/ApiClient';

/** An error without field details: { success: false, message }. */
export function expectError(result: ApiResult, status: number, message: string | RegExp): void {
  expect(result.status).toBe(status);
  expect(result.body.success).toBe(false);
  expect(result.body.message).toEqual(typeof message === 'string' ? message : expect.stringMatching(message));
  expect(result.body.data ?? null).toBeNull();
}

/** An error about one field only (SRS 4.5): "Validation failed" and the text in errors.{field}. */
export function expectFieldError(result: ApiResult, status: number, field: string, text: string): void {
  expect(result).toEqual({
    status,
    body: { success: false, message: 'Validation failed', errors: { [field]: text } },
  });
}

/** A successful list response with all paging fields. Returns the rows. */
export function expectPage(result: ApiResult, message: string, itemFields: string[]): any[] {
  expect(result.status).toBe(200);
  expect(result.body).toMatchObject({ success: true, message });
  expect(Object.keys(result.body.data)).toEqual(
    expect.arrayContaining(['content', 'page', 'size', 'totalElements', 'totalPages', 'first', 'last']));
  for (const item of result.body.data.content) {
    expect(Object.keys(item)).toEqual(expect.arrayContaining(itemFields));
  }
  return result.body.data.content;
}

/** An API date: UTC, ISO 8601, ending in "Z" (SRS 4.9). */
export const utcDateTime = () => expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/);
