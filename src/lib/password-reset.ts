import { appHomeUrl } from "./base-path";

const RESET_VIEW = "reset-password";
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export type PasswordResetLink =
  | { kind: "ready"; token: string }
  | { kind: "invalid" };

export function passwordResetRedirectUrl(
  origin: string,
  basePath: string | undefined,
): string {
  const url = new URL(appHomeUrl(origin, basePath));
  url.searchParams.set("view", RESET_VIEW);
  return url.toString();
}

export function readPasswordResetLink(
  search: string,
): PasswordResetLink | null {
  const params = new URLSearchParams(search);
  if (params.get("view") !== RESET_VIEW) return null;
  const token = params.get("token");
  if (!token || params.has("error")) return { kind: "invalid" };
  return { kind: "ready", token };
}

export function validateNewPassword(
  password: string,
  confirmation: string,
): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Use no more than ${MAX_PASSWORD_LENGTH} characters.`;
  }
  if (password !== confirmation) return "The passwords don't match.";
  return null;
}
