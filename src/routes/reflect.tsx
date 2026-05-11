import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { ChatMessage } from "@/components/ChatMessage";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/reflect")({
  head: () => ({
    meta: [
      { title: "Reflection Companion — Mudaheranwa" },
      { name: "description", content: "A gentle AI companion for memory, grief, and healing — trauma-informed reflection space." },
      { property: "og:title", content: "Reflection Companion — Mudaheranwa" },
      { property: "og:description", content: "Hold space with a gentle AI companion as you reflect on memory and healing." },
    ],
  }),
  component: ReflectPage,
});

interface Message {
  id: string;
  content: string;
  role: "ai" | "user";
}

const initialMessages: Message[] = [
  {
    id: "welcome",
    content:
      "Karibu. This is a quiet space to remember, to grieve, and to gently make sense of what you carry. There is no rush. What is on your heart today?",
    role: "ai",
  },
];

const prompts = [
  "Help me write a memory of someone I loved",
  "I want to honor a survivor's story",
  "I'm carrying heavy feelings today",
  "How do I begin to talk about this?",
];

const ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reflect-chat`;

function ReflectPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || streaming) return;
    setError(null);
    setInput("");

    const userMsg: Message = { id: `u-${Date.now()}`, content: text, role: "user" };
    const history = [...messages, userMsg];
    setMessages(history);
    setStreaming(true);

    try {
      const resp = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: history.map((m) => ({
            role: m.role === "ai" ? "assistant" : "user",
            content: m.content,
          })),
        }),
      });

      if (!resp.ok || !resp.body) {
        if (resp.status === 429) throw new Error("Please pause for a moment, then try again.");
        if (resp.status === 402) throw new Error("AI credits exhausted. Please add credits in workspace settings.");
        throw new Error("The companion is unavailable right now.");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      const aiId = `a-${Date.now()}`;
      setMessages((prev) => [...prev, { id: aiId, content: "", role: "ai" }]);

      let done = false;
      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantText += delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === aiId ? { ...m, content: assistantText } : m))
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-dvh bg-background">
      <TopBar title="Reflection" />

      <div className="px-4 py-2 border-b border-border flex items-center gap-2">
        <Sparkles size={14} className="text-primary" />
        <p className="text-[11px] text-muted-foreground">A gentle, trauma-informed companion</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} content={msg.content || (streaming ? "…" : "")} role={msg.role} />
        ))}
        {error && (
          <div className="text-xs text-destructive bg-destructive/10 rounded-md px-3 py-2">
            {error}
          </div>
        )}
      </div>

      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-[11px] text-muted-foreground mb-2">A few places to begin:</p>
          <div className="flex flex-wrap gap-2">
            {prompts.map((p) => (
              <button
                key={p}
                onClick={() => send(p)}
                className="text-[11px] px-3 py-1.5 rounded-full border border-border text-foreground/80 hover:border-primary hover:text-primary transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 pb-[calc(60px+env(safe-area-inset-bottom)+0.5rem)] border-t border-border">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Share what's on your heart…"
            rows={1}
            className="flex-1 bg-muted text-foreground text-sm px-4 py-2.5 rounded-2xl border border-border focus:outline-none focus:border-primary placeholder:text-muted-foreground resize-none max-h-32"
          />
          <button
            onClick={() => send()}
            disabled={streaming || !input.trim()}
            className="bg-primary text-primary-foreground p-2.5 rounded-full transition-opacity hover:opacity-90 disabled:opacity-40"
            aria-label="Send"
          >
            {streaming ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
