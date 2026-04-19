import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { ChatMessage } from "@/components/ChatMessage";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/reflect")({
  head: () => ({
    meta: [
      { title: "AI Reflection — Mudaheranwa" },
      { name: "description", content: "Guided reflection and memory structuring with AI companionship." },
      { property: "og:title", content: "AI Reflection — Mudaheranwa" },
      { property: "og:description", content: "Process memories and emotions with thoughtful AI-guided reflection." },
    ],
  }),
  component: ReflectPage,
});

interface Message {
  id: string;
  content: string;
  role: "ai" | "user";
  timestamp: string;
}

const initialMessages: Message[] = [
  {
    id: "1",
    content: "Welcome to your reflection space. This is a safe place to process memories, structure stories, and explore emotions at your own pace. How are you feeling today?",
    role: "ai",
    timestamp: "Now",
  },
];

const prompts = [
  "Help me write about a memory",
  "I want to honor someone",
  "Connect my story to a location",
  "How do I process difficult emotions?",
];

function ReflectPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), content: input, role: "user", timestamp: "Now" };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: "Thank you for sharing that with me. Memories like these are precious — they connect us to the people and places that shaped us. Would you like to explore this memory further, or perhaps link it to a location on the map?",
        role: "ai",
        timestamp: "Now",
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-dvh bg-background">
      <TopBar title="Reflection" />

      <div className="px-4 py-2 border-b border-border flex items-center gap-2">
        <Sparkles size={16} className="text-memorial" />
        <p className="text-[11px] text-muted-foreground">A safe space for memory and reflection</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} content={msg.content} role={msg.role} timestamp={msg.timestamp} />
        ))}
      </div>

      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-[11px] text-muted-foreground mb-2">Suggested prompts:</p>
          <div className="flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => setInput(prompt)}
                className="emotion-tag hover:emotion-tag-active transition-all text-[11px]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 pb-[calc(60px+env(safe-area-inset-bottom)+0.5rem)] border-t border-border">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Share your thoughts..."
            className="flex-1 bg-muted text-foreground text-sm px-4 py-2.5 rounded-full border border-border focus:outline-none focus:border-memorial placeholder:text-muted-foreground"
          />
          <button
            onClick={sendMessage}
            className="bg-foreground text-background p-2.5 rounded-full transition-opacity hover:opacity-80"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
