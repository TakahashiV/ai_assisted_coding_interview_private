import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap, type Schemas } from "@/api/client";

export type Message = Schemas["MessageDTO"];

/** Query keys live in one place so mutations can invalidate them precisely. */
export const messageKeys = {
  all: ["messages"] as const,
  list: (limit: number) => [...messageKeys.all, "list", limit] as const,
};

export function useMessages(limit = 20) {
  return useQuery({
    queryKey: messageKeys.list(limit),
    queryFn: async () => unwrap(await api.GET("/api/messages", { params: { query: { limit } } })),
  });
}

export function useCreateMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas["CreateMessageRequest"]) =>
      unwrap(await api.POST("/api/messages", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messageKeys.all }),
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.DELETE("/api/messages/{id}", { params: { path: { id } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messageKeys.all }),
  });
}
