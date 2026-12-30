# Neon setup notes

What to know before running or deploying Fieldmark.

## How it fits together

GitHub Pages serves a static Vite app. The browser talks to Neon Auth and to one
Neon Function, which is the only part that can reach Postgres, private storage
and AI Gateway. Secrets stay in the Function.

Auth, data, storage, credentials and the Function URL are separate for each Neon
branch. An account created on `dev` does not exist on `production`.

## Deploying

- Pushing Git `main` deploys the site only. The Function is deployed separately.
- The Neon branch behind the live site must be protected and have no expiry.
- Name the target branch explicitly, and don't use a development env file:

  ```bash
  npx neon@latest deploy --project-id "$NEON_PROJECT_ID" \
    --branch "$NEON_PRODUCTION_BRANCH_ID" --update-existing --no-env-pull
  ```

- Schema changes are additive and are applied by the Function.

## Auth

- Trust every origin the app uses. `localhost` and `127.0.0.1` are different
  origins.
- Before moving to a new domain, add it to Neon Auth and test Google sign-in, not
  just DNS and HTTPS.
- For Google sign-in, set `callbackURL`, `newUserCallbackURL` and
  `errorCallbackURL`. First-time users can otherwise land on the wrong page.
- GitHub Pages has no server-side routing, so return links use query parameters.
- Password reset links return to `/?view=reset-password` and last one hour. Turn on
  session revocation for each Neon branch:

  ```bash
  npx neon@latest neon-auth config email-password update \
    --revoke-sessions-on-password-reset \
    --project-id "$NEON_PROJECT_ID" --branch "$NEON_DEV_BRANCH_ID"
  ```

- Neon's shared email sender is rate-limited. Use a custom sender for heavier traffic.

## AI Gateway

- Listed models may not be enabled for your account. Test a real request.
- Models can be removed. If AI calls start failing with `unknown model`, update
  `NEON_AI_MODEL` or `NEON_IMAGE_MODEL` and redeploy the Function.
- Image generation can take over a minute, so retries must return the finished
  result rather than start another paid request.

## npm registries

The lockfile uses the public npm registry, and GitHub Actions installs from it.
If your network requires a corporate npm proxy, set it in your user-level
`~/.npmrc`. Don't commit a project `.npmrc` or proxy URLs in the lockfile.
