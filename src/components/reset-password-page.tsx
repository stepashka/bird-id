import { useEffect, useState, type FormEvent } from "react";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { Header } from "@/components/header";
import { SiteFooter } from "@/components/site-footer";
import type { AppView } from "@/lib/app-view";
import { authClient } from "@/lib/neon-auth";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  validateNewPassword,
  type PasswordResetLink,
} from "@/lib/password-reset";
import { sharedPageViewHref } from "@/lib/shared-page";

export function ResetPasswordPage({ link }: { link: PasswordResetLink }) {
  const [state, setState] = useState<"form" | "invalid" | "done">(
    link.kind === "ready" ? "form" : "invalid",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the one-time token out of the address bar and browser history.
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  function navigateToApp(view: AppView) {
    window.location.assign(sharedPageViewHref(window.location, view));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (link.kind !== "ready") return;
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password") ?? "");
    const problem = validateNewPassword(
      newPassword,
      String(form.get("confirmation") ?? ""),
    );
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      const result = await authClient.resetPassword({
        newPassword,
        token: link.token,
      });
      if (!result.error) {
        setState("done");
      } else if (result.error.code === "INVALID_TOKEN") {
        setState("invalid");
      } else {
        setError(result.error.message ?? "We couldn't change your password.");
      }
    } catch {
      setError("We couldn't change your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header onView={navigateToApp} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-12">
        {state === "invalid" ? (
          <>
            <p className="mt-10 text-dusk" role="alert">
              This reset link has expired or was already used. You can request a
              new one below.
            </p>
            <ForgotPasswordForm onBack={() => navigateToApp("identify")} />
          </>
        ) : state === "done" ? (
          <section className="mt-10 max-w-lg border-t border-ink/20 pt-8">
            <h1 className="font-display text-4xl">Password changed</h1>
            <p className="mt-2 text-dusk" role="status">
              You can now use your new password to sign in.
            </p>
            <button
              type="button"
              className="mt-6 bg-warbler px-5 py-2.5 text-ink"
              onClick={() => navigateToApp("identify")}
            >
              Continue to Fieldmark
            </button>
          </section>
        ) : (
          <section className="mt-10 max-w-lg border-t border-ink/20 pt-8">
            <h1 className="font-display text-4xl">Choose a new password</h1>
            <form className="mt-6 grid gap-4" onSubmit={submit}>
              <label className="grid gap-1.5">
                <span>New password</span>
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={MAX_PASSWORD_LENGTH}
                  required
                  className="border border-ink/30 bg-paper px-3 py-2.5"
                />
              </label>
              <label className="grid gap-1.5">
                <span>Confirm new password</span>
                <input
                  name="confirmation"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="border border-ink/30 bg-paper px-3 py-2.5"
                />
              </label>
              {error ? (
                <p className="text-dusk" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={busy}
                className="justify-self-start bg-warbler px-5 py-2.5 text-ink disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save new password"}
              </button>
            </form>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
