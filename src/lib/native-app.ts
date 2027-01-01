export const NATIVE_APP_UA = "MandavPanchangApp";

export function isNativeAppUserAgent(userAgent: string | null | undefined) {
  return Boolean(userAgent?.includes(NATIVE_APP_UA));
}
