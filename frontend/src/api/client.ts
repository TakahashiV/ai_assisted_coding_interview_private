import createClient from "openapi-fetch";

import type { components, paths } from "./schema";

/**
 * Typed REST client generated from the backend's OpenAPI spec.
 * Paths, params, bodies and responses are all type-checked against `schema.d.ts`.
 * After changing a backend endpoint/DTO: run `npm run gen:api` (backend must be running).
 */
// Same origin as the page: in dev, Vite proxies /api to Spring Boot (see vite.config.ts).
// `fetch` is looked up per call (not captured at import) so tests can stub it.
export const api = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? "",
  fetch: (request) => globalThis.fetch(request),
});

export type Schemas = components["schemas"];

/** RFC 7807 body returned by the backend for every error (see ApiExceptionHandler.kt). */
export type ProblemDetail = {
  status?: number;
  title?: string;
  detail?: string;
  errors?: unknown;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Unwraps an openapi-fetch result: returns `data`, or throws an ApiError with the
 * backend's human-readable message so TanStack Query can surface it in `error`.
 */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.error !== undefined || !result.response.ok) {
    const problem = (result.error ?? {}) as ProblemDetail;
    const message =
      problem.detail || problem.title || `Request failed (${result.response.status})`;
    throw new ApiError(result.response.status, message);
  }
  return result.data as T;
}
