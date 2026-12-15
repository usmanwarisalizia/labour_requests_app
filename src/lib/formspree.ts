const URL_ = process.env.EXPO_PUBLIC_FORMSPREE_URL ?? "https://formspree.io/f/mjyrwobd";
const ADMIN = process.env.EXPO_PUBLIC_ADMIN_EMAIL ?? "usmanwaris1999@gmail.com";

/** Emails the admin through Formspree. Never throws; returns success flag. */
export async function notifyAdmin(subject: string, fields: Record<string, string | number>) {
  try {
    const res = await fetch(URL_, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: subject, admin_email: ADMIN, ...fields }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
