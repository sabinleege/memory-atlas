import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Loader2, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/use-auth";
import { CONNECTION_OPTIONS, emptyAccountDetails, parseAccountDetails, type AccountDetailsFormState } from "@/lib/account-details";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: "signin" | "signup" } => search.mode === "signup" ? { mode: "signup" } : search.mode === "signin" ? { mode: "signin" } : {},
  head: () => ({
    meta: [
      { title: "Sign In — Mudaheranwa" },
      { name: "description", content: "Sign in or create an account to share memorials and stories." },
      { property: "og:title", content: "Sign In — Mudaheranwa" },
      { property: "og:description", content: "Join Mudaheranwa to share place-based memories and video testimonies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const credentialsSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  displayName: z.string().trim().max(60, "Name must be 60 characters or fewer"),
});

function AuthPage() {
  const navigate = useNavigate();
  const { mode = "signin" } = Route.useSearch();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [details, setDetails] = useState<AccountDetailsFormState>(emptyAccountDetails);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState("");

  useEffect(() => { if (user) void navigate({ to: "/profile" }); }, [user, navigate]);
  useEffect(() => { setError(null); setConfirmationEmail(""); }, [mode]);

  const setDetail = (key: keyof AccountDetailsFormState, value: string) => setDetails((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const credentials = credentialsSchema.safeParse({ email, password, displayName });
    if (!credentials.success) { setError(credentials.error.issues[0]?.message ?? "Check your details"); return; }
    const accountDetails = mode === "signup" ? parseAccountDetails(details) : null;
    if (accountDetails && "error" in accountDetails) { setError(accountDetails.error ?? "Check your welcome answers"); return; }
    setBusy(true);
    try {
      if (mode === "signup" && accountDetails?.data) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: credentials.data.email,
          password: credentials.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/profile`,
            data: {
              display_name: credentials.data.displayName || credentials.data.email.split("@")[0],
              ...accountDetails.data,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) { setConfirmationEmail(credentials.data.email); return; }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: credentials.data.email, password: credentials.data.password });
        if (signInError) throw signInError;
      }
      await navigate({ to: "/profile" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  const google = async () => {
    setBusy(true); setError(null);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/profile` });
    if (result.error) { setError(result.error.message); setBusy(false); }
  };

  return <div className="flex min-h-dvh items-center justify-center px-5 py-10">
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-3xl border border-border bg-card/90 p-6 gold-glow">
      <Link to="/profile" className="mb-1 block text-center text-xs text-muted-foreground">← Back to profile</Link>
      <h1 className="mb-1 text-center font-display text-3xl gold-text">Mudaheranwa</h1>
      <p className="mb-6 text-center text-xs text-muted-foreground">{mode === "signin" ? "Welcome back" : "Join the memorial community"}</p>

      {confirmationEmail ? <div className="py-6 text-center" role="status">
        <CheckCircle2 className="mx-auto mb-3 text-primary" size={36} />
        <h2 className="text-2xl">Check your email</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">We sent a confirmation link to <strong className="text-foreground">{confirmationEmail}</strong>. Open it to finish creating your account, then return to your profile.</p>
        <ButtonBack />
      </div> : <>
        <button onClick={google} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-3 py-2.5 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50">
          <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C41.4 35.6 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
          Continue with Google
        </button>
        <div className="my-4 flex items-center gap-3"><div className="h-px flex-1 bg-border" /><span className="text-[10px] uppercase tracking-wider text-muted-foreground">or</span><div className="h-px flex-1 bg-border" /></div>
        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && <>
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Your name" maxLength={60} className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" />
            <div className="rounded-2xl border border-border bg-background/40 p-3">
              <h2 className="text-lg">A short welcome</h2>
              <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">These answers stay private and help us care for the community. They never appear on your public profile.</p>
              <div className="space-y-3">
                <label className="block text-xs">Telephone number <span className="text-muted-foreground">(optional)</span><input type="tel" autoComplete="tel" value={details.phone} onChange={(event) => setDetail("phone", event.target.value)} placeholder="+250 …" maxLength={30} className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" /></label>
                <label className="block text-xs">Which best describes you?<select required value={details.connection_to_genocide} onChange={(event) => setDetail("connection_to_genocide", event.target.value)} className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"><option value="">Choose one</option>{CONNECTION_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
                <div className="grid grid-cols-[80px_1fr] gap-2">
                  <label className="block text-xs">Age<input type="number" inputMode="numeric" min="0" max="120" required value={details.age} onChange={(event) => setDetail("age", event.target.value)} className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" /></label>
                  <label className="block text-xs">Where do you currently live?<input autoComplete="country-name" required value={details.current_location} onChange={(event) => setDetail("current_location", event.target.value)} placeholder="City, country" maxLength={160} className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" /></label>
                </div>
              </div>
            </div>
          </>}
          <div className="relative"><Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" maxLength={255} className="w-full rounded-xl border border-border bg-input py-2.5 pl-9 pr-3 text-sm text-foreground focus:border-primary focus:outline-none" /></div>
          <div className="relative"><Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={6} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full rounded-xl border border-border bg-input py-2.5 pl-9 pr-3 text-sm text-foreground focus:border-primary focus:outline-none" /></div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold flex w-full items-center justify-center gap-2 py-3 text-sm disabled:opacity-50">{busy && <Loader2 size={14} className="animate-spin" />}{mode === "signin" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">{mode === "signin" ? "New here? " : "Have an account? "}<Link to="/auth" search={{ mode: mode === "signin" ? "signup" : "signin" }} className="text-primary hover:underline">{mode === "signin" ? "Create one" : "Sign in"}</Link></p>
      </>}
    </motion.div>
  </div>;
}

function ButtonBack() {
  return <Link to="/profile" className="btn-gold mt-5 inline-flex px-5 py-2.5 text-sm">Return to profile</Link>;
}
