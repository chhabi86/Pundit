export const MANDAV_APP_UA = "MandavPanchangApp";

export function isMandavNativeApp(userAgent: string | null | undefined) {
  return Boolean(userAgent && userAgent.includes(MANDAV_APP_UA));
}
