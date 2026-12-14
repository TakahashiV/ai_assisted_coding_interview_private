import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useCreateMessage } from "./api";

const MAX_LENGTH = 500;

export function CreateMessageDialog() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const createMessage = useCreateMessage();

  const trimmed = content.trim();
  const tooLong = content.length > MAX_LENGTH;
  const canSubmit = trimmed.length > 0 && !tooLong && !createMessage.isPending;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setContent("");
      createMessage.reset();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    createMessage.mutate(
      { content: trimmed },
      {
        onSuccess: () => {
          toast.success("Message posted");
          handleOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> New message
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
            <DialogDescription>Share something with the team.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <Label htmlFor="message-content">Message</Label>
            <Textarea
              id="message-content"
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?"
              aria-invalid={tooLong}
            />
            <p
              className={`text-right text-xs ${tooLong ? "text-destructive" : "text-muted-foreground"}`}
            >
              {content.length}/{MAX_LENGTH}
            </p>
            {createMessage.error && (
              <p role="alert" className="text-sm text-destructive">
                {createMessage.error.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {createMessage.isPending ? "Posting…" : "Post message"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
