/**
 * Cookie configuration helpers for cross-origin Vercel frontend + VPS backend.
 * In production over HTTPS, SameSite=None + Secure=true is required so the browser
 * sends the httpOnly refreshToken cookie on credentialed cross-site API requests.
 */
export const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === "production";
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };

  if (maxAgeMs !== undefined) {
    options.maxAge = maxAgeMs;
  }

  if (process.env.COOKIE_DOMAIN) {
    options.domain = process.env.COOKIE_DOMAIN;
  }

  return options;
};

export const getClearCookieOptions = () => {
  const { maxAge: _ignored, ...options } = getCookieOptions();
  return options;
};
