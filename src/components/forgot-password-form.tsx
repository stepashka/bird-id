import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/neon-auth";
import { passwordResetRedirectUrl } from "@/lib/password-reset";

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    setBusy(true);
    setError(null);
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: passwordResetRedirectUrl(
          window.location.origin,
          import.meta.env.BASE_URL,
        ),
      });
      if (result.error) {
        setError("We couldn't send a reset link. Please try again shortly.");
      } else {
        setSent(true);
      }
    } catch {
      setError("We couldn't send a reset link. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 max-w-lg border-t border-ink/20 pt-8">
      <h2 className="font-display text-4xl">Reset your password</h2>
      {sent ? (
        <p className="mt-2 text-dusk" role="status">
          If an account uses that email, a reset link is on its way. It works for
          one hour. Check your spam folder if you don't see it.
        </p>
      ) : (
        <>
          <p className="mt-2 text-dusk">
            Enter your email and we'll send you a link to choose a new password.
          </p>
          <form className="mt-6 grid gap-4" onSubmit={submit}>
            <label className="grid gap-1.5">
              <span>Email</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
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
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}
      <button
        type="button"
        className="mt-5 text-dusk underline underline-offset-4"
        onClick={onBack}
      >
        Back to sign in
      </button>
    </section>
  );
}
