export const NEWSLETTER_FROM: string;
export const NEWSLETTER_SITE: string;
export const NEWSLETTER_EMAIL: string;
export const NEWSLETTER_INSTAGRAM: string;
export const NEWSLETTER_YOUTUBE: string;

export function readEnv(name: string): string;
export function normalizeEmail(value: unknown): string;
export function isStrictEmail(value: unknown): boolean;
export function newsletterSecret(): string;
export function signUnsubscribeToken(email: string, secret?: string): string;
export function verifyUnsubscribeToken(email: string, token: string, secret?: string): boolean;
export function publicSiteUrl(requestUrl?: string): string;
export function unsubscribeUrl(email: string, origin?: string): string;
export function escapeHtml(value: unknown): string;
export function wrapEmailHtml(options: {
  previewText?: string;
  bodyHtml: string;
  unsubscribeHref?: string;
  greetingName?: string;
}): string;
export function welcomeEmail(options: {
  email: string;
  name?: string;
  origin?: string;
}): {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  headers: Record<string, string>;
};
export function missingConfigMessage(): string;
