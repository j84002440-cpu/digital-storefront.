"use client";

import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Logo } from "@/components/ui/logo";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseEnvironment, supabaseConfigurationMessage } from "@/lib/supabase/config";

export type AuthMode = "login" | "signup" | "forgot-password" | "reset-password";

type Notice = { type: "success" | "error"; message: string };

const copy: Record<AuthMode, { eyebrow: string; title: string; description: string }> = {
  login: {
    eyebrow: "WELCOME BACK",
    title: "Sign in to your account",
    description: "Your storefront and creator tools are right where you left them.",
  },
  signup: {
    eyebrow: "YOUR NEXT CHAPTER STARTS HERE",
    title: "Create your account",
    description: "Set up your creator profile and make a home for what you create.",
  },
  "forgot-password": {
    eyebrow: "ACCOUNT RECOVERY",
    title: "Reset your password",
    description: "We’ll email you a secure link to choose a new password.",
  },
  "reset-password": {
    eyebrow: "ALMOST THERE",
    title: "Choose a new password",
    description: "Use at least 8 characters to keep your account secure.",
  },
};

function authErrorMessage(error: unknown) {
  if (!(error instanceof Error)) return "Something went wrong. Please try again.";

  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials") || message.includes("invalid email or password")) {
    return "That email and password combination wasn’t recognized.";
  }
  if (message.includes("email not confirmed")) {
    return "Email confirmation is still enabled in Supabase. Disable “Confirm email” in Supabase Authentication → Providers → Email to register without confirming.";
  }
  if (message.includes("session missing") || message.includes("session not found") || message.includes("expired")) {
    return "That password reset link is invalid or expired. Request a new reset email and try again.";
  }
  if (message.includes("already registered") || message.includes("already exists")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (message.includes("email") && message.includes("rate limit")) {
    return "Supabase’s built-in email provider allows only 2 emails per hour per project. Wait for the limit to reset or configure custom SMTP in Supabase Authentication settings.";
  }
  if (message.includes("password")) {
    return error.message;
  }
  if (message.includes("email")) {
    return error.message;
  }
  if (message === supabaseConfigurationMessage.toLowerCase()) return error.message;
  return "We couldn’t complete that request. Check your connection and try again.";
}

function getQueryNotice(searchParams: URLSearchParams) {
  if (searchParams.get("setup") === "required" && !getSupabaseEnvironment()) {
    return { type: "error" as const, message: supabaseConfigurationMessage };
  }
  if (searchParams.get("loggedOut") === "1") {
    return { type: "success" as const, message: "You’ve been signed out." };
  }
  if (searchParams.get("passwordUpdated") === "1") {
    return { type: "success" as const, message: "Your password has been updated. Sign in with your new password." };
  }
  if (searchParams.get("error") === "callback") {
    return { type: "error" as const, message: "That recovery link is invalid or expired. Request a fresh email and try again." };
  }
  if (searchParams.get("error") === "session") {
    return { type: "error" as const, message: "We couldn’t verify your session. Please sign in again." };
  }
  return null;
}

function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeRedirectPath(searchParams.get("next"));
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(() => getQueryNotice(new URLSearchParams(searchParams.toString())));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    if (mode === "signup" && fullName.trim().length < 2) {
      setNotice({ type: "error", message: "Enter your full name to create your profile." });
      return;
    }
    if ((mode === "signup" || mode === "reset-password") && password !== confirmPassword) {
      setNotice({ type: "error", message: "Your passwords don’t match." });
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.replace(nextPath);
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const trimmedEmail = email.trim();
        const trimmedName = fullName.trim();

        const registerResponse = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName: trimmedName, email: trimmedEmail, password }),
        });

        if (registerResponse.status !== 501) {
          const registerBody = (await registerResponse.json().catch(() => null)) as { error?: string } | null;
          if (!registerResponse.ok) {
            throw new Error(registerBody?.error || "Could not create your account.");
          }

          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
          if (signInError) throw signInError;
          router.replace(nextPath);
          router.refresh();
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { full_name: trimmedName },
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace(nextPath);
          router.refresh();
          return;
        }
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) throw signInError;
        router.replace(nextPath);
        router.refresh();
        return;
      }

      if (mode === "forgot-password") {
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (error) throw error;
        setNotice({
          type: "success",
          message: "If an account matches that email, a password reset link is on its way.",
        });
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      router.replace("/login?passwordUpdated=1");
      router.refresh();
    } catch (error) {
      setNotice({ type: "error", message: authErrorMessage(error) });
    } finally {
      setPending(false);
    }
  }

  const panelCopy = copy[mode];
  const isPasswordMode = mode === "login" || mode === "signup" || mode === "reset-password";
  const passwordLabel = mode === "reset-password" ? "New password" : "Password";

  return (
    <main className="auth-page">
      <div className="auth-frame">
        <aside className="auth-brand-panel">
          <Link href="/" className="auth-brand-logo" aria-label="Digital Storefront home">
            <Logo inverse />
          </Link>

          <div className="auth-brand-copy">
            <p className="auth-brand-eyebrow"><Sparkles size={14} /> MADE FOR WHAT YOU MAKE</p>
            <h1>Your creative business, <span>all in one place.</span></h1>
            <p>Bring your products, your brand, and your audience together in one little corner of the internet.</p>
          </div>

          <div className="auth-brand-preview" aria-hidden="true">
            <div className="auth-preview-top">
              <span className="auth-preview-store-mark">M</span>
              <span><strong>Maya&apos;s Studio</strong><small>Thoughtful digital goods</small></span>
              <span className="auth-preview-bag"><LockKeyhole size={15} /></span>
            </div>
            <div className="auth-preview-art">
              <span>MADE WITH A LITTLE MORE MEANING</span>
              <i /><i />
            </div>
            <div className="auth-preview-product-row">
              <span className="auth-product-cover"><i /><i /></span>
              <span><strong>The Sunday Reset</strong><small>A gentle planner for clearer days</small></span>
              <b>$18</b>
            </div>
          </div>

          <p className="auth-brand-footnote"><Check size={14} /> Your brand. Your products. Your next step.</p>
        </aside>

        <section className="auth-form-panel" aria-labelledby="auth-title">
          <Link href="/" className="auth-mobile-logo" aria-label="Digital Storefront home">
            <Logo />
          </Link>

          <div className="auth-form-content">
            <p className="auth-form-eyebrow">{panelCopy.eyebrow}</p>
            <h2 id="auth-title">{panelCopy.title}</h2>
            <p className="auth-form-description">{panelCopy.description}</p>

            {notice && (
              <div className={`auth-notice is-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
                <span aria-hidden="true">{notice.type === "success" ? <Check size={16} /> : "!"}</span>
                <p>{notice.message}</p>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "signup" && (
                <div className="auth-field-group">
                  <label htmlFor="auth-full-name">Full name</label>
                  <input
                    id="auth-full-name"
                    className="field auth-field"
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.currentTarget.value)}
                    placeholder="Your name"
                  />
                </div>
              )}

              {mode !== "reset-password" && (
                <div className="auth-field-group">
                  <label htmlFor="auth-email">Email address</label>
                  <div className="auth-input-with-icon">
                    <Mail size={17} aria-hidden="true" />
                    <input
                      id="auth-email"
                      className="field auth-field"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.currentTarget.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
              )}

              {isPasswordMode && (
                <>
                  <div className="auth-field-group">
                    <div className="auth-field-label-row">
                      <label htmlFor="auth-password">{passwordLabel}</label>
                      {mode === "login" && (
                        <Link href={nextPath === "/dashboard" ? "/forgot-password" : `/forgot-password?next=${encodeURIComponent(nextPath)}`}>
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <div className="auth-password-input">
                      <LockKeyhole size={16} aria-hidden="true" />
                      <input
                        id="auth-password"
                        className="field auth-field"
                        type={showPassword ? "text" : "password"}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        minLength={mode === "login" ? undefined : 8}
                        required
                        value={password}
                        onChange={(event) => setPassword(event.currentTarget.value)}
                        placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"}
                      />
                      <button
                        className="auth-password-toggle"
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {(mode === "signup" || mode === "reset-password") && (
                    <div className="auth-field-group">
                      <label htmlFor="auth-confirm-password">Confirm password</label>
                      <input
                        id="auth-confirm-password"
                        className="field auth-field"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.currentTarget.value)}
                        placeholder="Enter your password again"
                      />
                    </div>
                  )}
                </>
              )}

              {(mode === "forgot-password") && (
                <p className="auth-private-note">
                  For your privacy, we’ll show the same confirmation whether or not that email is registered.
                </p>
              )}

              <button className="button button-primary auth-submit" type="submit" disabled={pending}>
                {pending ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : mode === "forgot-password" ? "Send reset link" : "Update password"}
                {!pending && <ArrowRight size={16} />}
              </button>
            </form>

            {mode === "login" && (
              <p className="auth-switch-prompt">New to Digital Storefront? <Link href={nextPath === "/dashboard" ? "/signup" : `/signup?next=${encodeURIComponent(nextPath)}`}>Create an account</Link></p>
            )}
            {mode === "signup" && (
              <p className="auth-switch-prompt">Already have an account? <Link href={nextPath === "/dashboard" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`}>Sign in</Link></p>
            )}
            {(mode === "forgot-password" || mode === "reset-password") && (
              <p className="auth-switch-prompt"><Link href={nextPath === "/dashboard" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`}>Back to sign in</Link></p>
            )}
          </div>

          <div className="auth-form-footer">
            <span>© Digital Storefront</span>
            <span><LockKeyhole size={13} /> Secure account access</span>
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthPanel({ mode }: { mode: AuthMode }) {
  return (
    <Suspense
      fallback={
        <main className="auth-page">
          <div className="auth-loading-state" role="status">
            <span className="auth-loading-mark" />
            <span>Loading secure account access…</span>
          </div>
        </main>
      }
    >
      <AuthForm mode={mode} />
    </Suspense>
  );
}
