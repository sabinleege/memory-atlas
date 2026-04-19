import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Mudaheranwa" },
      { name: "description", content: "Manage your account, privacy and notification preferences." },
      { property: "og:title", content: "Settings — Mudaheranwa" },
      { property: "og:description", content: "Account, privacy, and notification settings." },
    ],
  }),
  component: SettingsPage,
});

function Toggle({ label, hint, defaultOn = false }: { label: string; hint?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button onClick={() => setOn(!on)} className="w-full flex items-center justify-between py-3">
      <div className="text-left">
        <p className="text-sm text-foreground">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <span className={`relative inline-flex h-6 w-11 rounded-full transition-colors ${on ? "bg-memorial" : "bg-muted"}`}>
        <span className={`absolute top-0.5 ${on ? "left-5" : "left-0.5"} h-5 w-5 rounded-full bg-card border border-border transition-all`} />
      </span>
    </button>
  );
}

function Row({ label, hint }: { label: string; hint?: string }) {
  return (
    <button className="w-full flex items-center justify-between py-3">
      <div className="text-left">
        <p className="text-sm text-foreground">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <ChevronRight size={16} className="text-muted-foreground" />
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="story-card mt-3">
      <p className="px-4 pt-3 text-[10px] uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="px-4 divide-y divide-border">{children}</div>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title="Settings" />
      <div className="px-4 pb-4">
        <Section title="Account">
          <Row label="Edit profile" hint="Name, handle, bio, picture" />
          <Row label="Account privacy" hint="Public, friends, private" />
          <Row label="Blocked accounts" />
        </Section>

        <Section title="Notifications">
          <Toggle label="Push notifications" defaultOn />
          <Toggle label="New comments on my stories" defaultOn />
          <Toggle label="AI reflection reminders" />
        </Section>

        <Section title="Privacy & Security">
          <Toggle label="Two-factor authentication" />
          <Row label="Login activity" />
          <Row label="Data download" />
        </Section>

        <Section title="Display">
          <Toggle label="Dark theme" />
          <Row label="Language" hint="English (US)" />
        </Section>

        <Section title="Support">
          <Row label="Help center" />
          <Row label="Report a problem" />
          <Row label="About Mudaheranwa" />
        </Section>
      </div>
    </div>
  );
}
