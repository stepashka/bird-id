import { useState } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { FeedbackPanel } from "@/components/feedback-panel";
import { Header } from "@/components/header";
import { SiteFooter } from "@/components/site-footer";
import { HistoryPanel } from "@/components/history-panel";
import { IdentifyPanel } from "@/components/identify-panel";
import { ResetPasswordPage } from "@/components/reset-password-page";
import { SharedIdentificationPage } from "@/components/shared-identification-page";
import {
  appViewUrl,
  readAppView,
  type AppView,
} from "@/lib/app-view";
import { authClient } from "@/lib/neon-auth";
import { readPasswordResetLink } from "@/lib/password-reset";
import { readShareToken } from "@/lib/share-link";

export default function App() {
  // Read once: the reset page removes the token from the URL after loading.
  const [resetLink] = useState(() =>
    readPasswordResetLink(window.location.search),
  );
  const shareToken = readShareToken(window.location.search);
  if (shareToken) return <SharedIdentificationPage token={shareToken} />;
  if (resetLink) return <ResetPasswordPage link={resetLink} />;
  return <AuthenticatedApp />;
}

function AuthenticatedApp() {
  const [view, setView] = useState<AppView>(() =>
    readAppView(window.location.search),
  );
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  function chooseView(nextView: AppView) {
    window.history.replaceState(
      null,
      "",
      appViewUrl(window.location, nextView),
    );
    setView(nextView);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header view={view} onView={chooseView} userEmail={user?.email} />

      {view === "feedback" ? (
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-12">
          <h1 className="font-display text-5xl">Feedback</h1>
          <p className="mt-3 max-w-xl text-[1.15rem] leading-relaxed text-dusk">
            Found something confusing, delightful, or broken? Send a short note
            and, if useful, a screenshot.
          </p>
          {isPending ? (
            <p className="mt-8 text-lichen">Checking your session…</p>
          ) : user ? (
            <FeedbackPanel signedIn />
          ) : (
            <AuthPanel purpose="feedback" />
          )}
        </main>
      ) : view === "log" ? (
        user ? (
          <HistoryPanel userId={user.id} />
        ) : (
          <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-12">
            <h1 className="font-display text-5xl">Your log</h1>
            {isPending ? (
              <p className="mt-8 text-lichen">Checking your session…</p>
            ) : (
              <AuthPanel />
            )}
          </main>
        )
      ) : (
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-12">
          <p className="max-w-xl text-[1.15rem] leading-relaxed text-dusk">
            Photograph a bird. Fieldmark names the species and files it with the
            rest of your identifications.
          </p>
          {isPending ? (
            <p className="mt-10 text-lichen">Checking your session…</p>
          ) : user ? (
            <div className="mt-8">
              <IdentifyPanel signedIn />
            </div>
          ) : (
            <AuthPanel />
          )}
        </main>
      )}
      <SiteFooter />
    </div>
  );
}
