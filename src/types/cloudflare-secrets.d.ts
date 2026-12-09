// Extends the generated CloudflareEnv with runtime secrets configured via
// .dev.vars (local) and `wrangler secret put` (production).
interface CloudflareEnv {
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  TURNSTILE_SECRET_KEY?: string;
  /** Comma-separated emails allowed to activate packages at /admin. */
  ADMIN_EMAILS?: string;
  /** Flip for Business secret key. Unset means orders wait for an admin instead of a payment. */
  FLIP_SECRET_KEY?: string;
  /** Validation token Flip sends with every callback. */
  FLIP_VALIDATION_TOKEN?: string;
  /** Flip API base URL. Defaults to the sandbox; production is https://bigflip.id/api. */
  FLIP_API_URL?: string;
}
