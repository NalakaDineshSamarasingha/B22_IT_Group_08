import { APIRequestContext } from '@playwright/test';

/** The response structure used by every API (SRS 4.5). */
export interface ApiBody<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface ApiResult<T = any> {
  status: number;
  body: ApiBody<T>;
}

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Sends JSON requests, with a bearer token when one is given. Base for all API classes. */
export class ApiClient {
  constructor(private readonly request: APIRequestContext, private readonly token?: string) {}

  /** `data` is an object, or a string that is already JSON (to control how a number is written). */
  async send<T = any>(method: Method, path: string, data?: unknown): Promise<ApiResult<T>> {
    const response = await this.request.fetch(path, {
      method,
      data,
      headers: {
        ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      },
    });
    return { status: response.status(), body: await response.json() };
  }

  /** For test setup: fails immediately if the request is not successful. */
  async sendOk<T = any>(method: Method, path: string, data?: unknown): Promise<T> {
    const { status, body } = await this.send<T>(method, path, data);
    if (!body.success) throw new Error(`Setup failed: ${method} ${path} -> ${status} ${JSON.stringify(body)}`);
    return body.data as T;
  }
}
