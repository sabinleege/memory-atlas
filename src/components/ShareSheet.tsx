import { motion, AnimatePresence } from "framer-motion";
import { X, Link as LinkIcon, MessageCircle, Send, Music2, Camera, Mail, Copy } from "lucide-react";
import { useState } from "react";

interface ShareSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  url?: string;
}

const targets = [
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle, color: "oklch(0.7 0.18 150)", url: (u: string, t: string) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}` },
  { key: "instagram", label: "Instagram", icon: Camera, color: "oklch(0.6 0.22 350)", url: (u: string) => `https://www.instagram.com/?url=${encodeURIComponent(u)}` },
  { key: "tiktok", label: "TikTok", icon: Music2, color: "oklch(0.18 0 0)", url: () => `https://www.tiktok.com/` },
  { key: "telegram", label: "Telegram", icon: Send, color: "oklch(0.65 0.15 240)", url: (u: string, t: string) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { key: "email", label: "Email", icon: Mail, color: "oklch(0.55 0.1 30)", url: (u: string, t: string) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(u)}` },
];

export function ShareSheet({ open, onClose, title = "A story from Mudaheranwa", url }: ShareSheetProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");

  const tryNative = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        onClose();
      } catch {
        /* user cancelled */
      }
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[900] bg-black/40"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed bottom-0 left-0 right-0 z-[1000] bg-card border-t border-border rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <div className="mx-auto mt-2 mb-3 h-1 w-10 rounded-full bg-muted" />
            <div className="flex items-center justify-between px-4">
              <h3 className="text-sm font-semibold text-foreground">Share</h3>
              <button onClick={onClose} className="p-1 text-muted-foreground"><X size={18} /></button>
            </div>

            <div className="px-4 pt-3 pb-2 grid grid-cols-4 gap-3">
              {targets.map((t) => (
                <a
                  key={t.key}
                  href={t.url(shareUrl, title)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center gap-1.5"
                  onClick={onClose}
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                    style={{ background: t.color }}
                  >
                    <t.icon size={20} />
                  </div>
                  <span className="text-[10px] text-foreground">{t.label}</span>
                </a>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-border space-y-2">
              <button
                onClick={tryNative}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted text-foreground text-sm"
              >
                <Send size={16} /> More options (system share)
              </button>
              <button
                onClick={copy}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted text-foreground text-sm"
              >
                {copied ? <Copy size={16} className="text-memorial" /> : <LinkIcon size={16} />}
                {copied ? "Link copied" : "Copy link"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
