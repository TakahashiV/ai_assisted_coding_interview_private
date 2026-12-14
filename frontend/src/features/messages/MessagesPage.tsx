import { AlertCircle, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { timeAgo } from "@/lib/utils";

import { useDeleteMessage, useMessages } from "./api";
import { CreateMessageDialog } from "./CreateMessageDialog";

/**
 * Reference feature: every list page should handle loading, error, empty and data states,
 * and give feedback (toast) after every mutation.
 */
export function MessagesPage() {
  const messages = useMessages();
  const deleteMessage = useDeleteMessage();

  function handleDelete(id: string) {
    deleteMessage.mutate(id, {
      onSuccess: () => toast.success("Message deleted"),
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="grid gap-1.5">
          <CardTitle>Messages</CardTitle>
          <CardDescription>The latest messages from your team.</CardDescription>
        </div>
        <CreateMessageDialog />
      </CardHeader>

      <CardContent>
        {messages.isPending ? (
          <div className="grid gap-3" aria-label="Loading messages">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : messages.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center"
          >
            <AlertCircle className="text-destructive size-6" />
            <p className="text-muted-foreground text-sm">
              Couldn&apos;t load messages: {messages.error.message}
            </p>
            <Button variant="outline" size="sm" onClick={() => messages.refetch()}>
              Try again
            </Button>
          </div>
        ) : messages.data.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <MessageSquare className="text-muted-foreground size-6" />
            <p className="font-medium">No messages yet</p>
            <p className="text-muted-foreground text-sm">Post the first one to get started.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Message</TableHead>
                <TableHead className="w-40">Posted</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.data.map((message) => (
                <TableRow key={message.id}>
                  <TableCell className="font-medium whitespace-pre-wrap">
                    {message.content}
                  </TableCell>
                  <TableCell
                    className="text-muted-foreground"
                    title={new Date(message.createdAt).toLocaleString()}
                  >
                    {timeAgo(message.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete message: ${message.content}`}
                      disabled={deleteMessage.isPending && deleteMessage.variables === message.id}
                      onClick={() => handleDelete(message.id)}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
