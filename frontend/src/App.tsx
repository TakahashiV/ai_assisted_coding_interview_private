import { Toaster } from "@/components/ui/sonner";
import { MessagesPage } from "@/features/messages/MessagesPage";

export function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-6">
          <div className="grid size-7 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            P
          </div>
          <span className="font-semibold">Playground</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <MessagesPage />
      </main>
      <Toaster />
    </div>
  );
}
