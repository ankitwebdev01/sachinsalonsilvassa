import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSalonContent } from "@/components/salon/Content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import logoSrc from "@/assets/sachin-salon-logo.png";
import { SalonImage } from "@/components/salon/SalonImage";

const logo = { url: logoSrc };

type AuthMode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Account Sign In | Sachin Family Saloon" }, { name: "description", content: "Sign in or create a private customer account for Sachin Family Saloon." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Account Sign In | Sachin Family Saloon" }, { property: "og:description", content: "Secure access to your Sachin Family Saloon account." }, { property: "og:url", content: "/auth" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthPage,
});

function AuthPage() {
  const content = useSalonContent();
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function continueToAccount() {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setMessage(userError?.message ?? "We could not confirm the sign-in. Please try again.");
      return;
    }
    const { data: adminRole, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (roleError) {
      setMessage("You are signed in, but we could not confirm your account access. Please try again.");
      return;
    }
    await navigate({ to: adminRole ? "/dashboard" : "/account", replace: true });
  }

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active || !user) return;
      const { data: adminRole, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
      if (!active) return;
      if (error) {
        setMessage("Your saved sign-in is active, but account access could not be checked. Please try again.");
        return;
      }
      await navigate({ to: adminRole ? "/dashboard" : "/account", replace: true });
    }
    void restoreSession();
    return () => { active = false; };
  }, [navigate]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setMessage(error?.message ?? "Check your email for a password reset link.");
      setBusy(false);
      return;
    }
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: name.trim(), phone: phone.trim() } } });
      if (error) setMessage(error.message);
      else if (data.session) await continueToAccount();
      else setMessage("Account created. Confirm your email before signing in.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else await continueToAccount();
    setBusy(false);
  }

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) setMessage(result.error.message);
      else if (!result.redirected) await continueToAccount();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google sign-in could not be started. Please try again.");
    }
    setBusy(false);
  }

  function changeMode(next: AuthMode) {
    setMode(next);
    setMessage("");
  }

  return <main className="grid min-h-screen place-items-center bg-secondary px-4 py-8">
    <div className="w-full max-w-md rounded-lg bg-card p-6 shadow-xl sm:p-7">
      <a href="/" className="mb-6 flex items-center gap-3">
        <SalonImage src={content.appearance.logoUrl || logo.url} fallbackSrc={logo.url} alt={`${content.business.name} logo`} className="h-12 w-12 rounded-full object-contain" />
        <span className="font-extrabold">{content.business.name}</span>
      </a>
      <h1 className="text-2xl font-extrabold">{mode === "signin" ? "Sign in to your account" : mode === "signup" ? "Create your account" : "Reset your password"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Customer profiles are private to each account. Salon dashboard access stays restricted to the owner.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && <>
          <Input aria-label="Your name" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
          <Input aria-label="Phone number" type="tel" placeholder="Phone number (optional)" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
        </>}
        <Input aria-label="Email address" type="email" placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
        {mode !== "forgot" && <Input aria-label="Password" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required />}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</Button>
      </form>
      {mode !== "forgot" && <>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
        <Button type="button" variant="outline" className="w-full gap-2" disabled={busy} onClick={signInWithGoogle}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continue with Google
        </Button>
      </>}
      {message && <p role="status" className="mt-4 rounded-md bg-secondary p-3 text-sm">{message}</p>}
      <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
        {mode !== "forgot" && <Button type="button" variant="link" onClick={() => changeMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Already have an account? Sign in" : "Create a customer account"}</Button>}
        <Button type="button" variant="link" onClick={() => changeMode(mode === "forgot" ? "signin" : "forgot")}>{mode === "forgot" ? "Back to sign in" : "Forgot password?"}</Button>
      </div>
    </div>
  </main>;
}
