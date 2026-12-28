/** Only call this from server components, or the address ends up in the site's JavaScript. */
export function getEmailAddress(): string {
  const user = process.env.NEXT_PUBLIC_EMAIL_USER ?? "tommyross";
  const domain = process.env.NEXT_PUBLIC_EMAIL_DOMAIN ?? "me.com";
  return `${user}@${domain}`;
}

const key = (index: number) => 37 + ((index * 7) % 80);

/** Not a secret, just unreadable to scrapers looking for addresses. */
export const scramble = (text: string) =>
  Array.from(text, (letter, i) =>
    (letter.charCodeAt(0) ^ key(i)).toString(16).padStart(2, "0"),
  ).join("");

export const unscramble = (scrambled: string) =>
  (scrambled.match(/../g) ?? [])
    .map((pair, i) => String.fromCharCode(parseInt(pair, 16) ^ key(i)))
    .join("");
