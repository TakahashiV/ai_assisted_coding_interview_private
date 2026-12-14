import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { mockFetch, renderWithClient } from "@/test/utils";

import { MessagesPage } from "./MessagesPage";

const now = new Date().toISOString();

describe("MessagesPage", () => {
  it("renders messages from the API", async () => {
    mockFetch([
      {
        path: "/api/messages",
        body: [{ id: "1", content: "Hello from the test", createdAt: now }],
      },
    ]);

    renderWithClient(<MessagesPage />);

    expect(await screen.findByText("Hello from the test")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    mockFetch([{ path: "/api/messages", body: [] }]);

    renderWithClient(<MessagesPage />);

    expect(await screen.findByText("No messages yet")).toBeInTheDocument();
  });

  it("shows the backend error message", async () => {
    mockFetch([{ path: "/api/messages", status: 500, body: { detail: "Database is down" } }]);

    renderWithClient(<MessagesPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Database is down");
  });

  it("creates a message and refetches the list", async () => {
    const fetchMock = mockFetch([
      { path: "/api/messages", body: [] },
      {
        method: "POST",
        path: "/api/messages",
        status: 201,
        body: { id: "2", content: "New one", createdAt: now },
      },
    ]);
    const user = userEvent.setup();

    renderWithClient(<MessagesPage />);
    await screen.findByText("No messages yet");

    await user.click(screen.getByRole("button", { name: /new message/i }));
    const submit = screen.getByRole("button", { name: /post message/i });
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText("Message", { exact: true }), "New one");
    await user.click(submit);

    await waitFor(() => {
      const posts = fetchMock.mock.calls.filter(
        ([input]) => input instanceof Request && input.method === "POST",
      );
      expect(posts).toHaveLength(1);
    });
    const [postRequest] = fetchMock.mock.calls.find(
      ([input]) => input instanceof Request && input.method === "POST",
    )!;
    expect(await (postRequest as Request).json()).toEqual({ content: "New one" });
  });
});
