import { motion } from "framer-motion";

interface ChatMessageProps {
  content: string;
  role: "ai" | "user";
  timestamp?: string;
}

export function ChatMessage({ content, role, timestamp }: ChatMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] px-4 py-3 ${
          role === "ai" ? "chat-ai" : "chat-user"
        }`}
      >
        <p className="text-sm text-foreground leading-relaxed">{content}</p>
        {timestamp && (
          <p className="mt-1 text-[10px] text-muted-foreground">{timestamp}</p>
        )}
      </div>
    </motion.div>
  );
}
