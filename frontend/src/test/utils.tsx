import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { vi } from "vitest";

/** Render a component with a fresh, non-retrying QueryClient. */
export function renderWithClient(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

type Route = { method?: string; path: string; status?: number; body?: unknown };

/**
 * Stub `fetch` with a tiny route table. Unmatched requests fail the test loudly.
 * Example: mockFetch([{ path: "/api/messages", body: [] }])
 */
export function mockFetch(routes: Route[]) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const request = input instanceof Request ? input : new Request(String(input));
    const url = new URL(request.url, "http://localhost");
    const route = routes.find(
      (r) => (r.method ?? "GET") === request.method && url.pathname === r.path,
    );
    if (!route) throw new Error(`Unmocked request: ${request.method} ${url.pathname}`);
    const status = route.status ?? 200;
    return new Response(status === 204 ? null : JSON.stringify(route.body ?? null), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
}
