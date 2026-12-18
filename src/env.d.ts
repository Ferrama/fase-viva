/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly SITE_URL?: string;
  readonly RESEND_API_KEY?: string;
  readonly RESEND_AUDIENCE_ID?: string;
  readonly NEWSLETTER_SECRET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
