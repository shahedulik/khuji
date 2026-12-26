export function escapeXml(value: string): string {
  const validXmlText = Array.from(value)
    .filter((character) => {
      const codePoint = character.codePointAt(0)!;
      return codePoint === 0x9 || codePoint === 0xa || codePoint === 0xd ||
        (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
        (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
        (codePoint >= 0x10000 && codePoint <= 0x10ffff);
    })
    .join("");
  return validXmlText.replace(/[<>&"']/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
    });
}

export function renderTrustBadgeSvg({
  name,
  score,
  verifiedCount,
}: {
  name: string;
  score: string;
  verifiedCount: number;
}): string {
  const safeName = escapeXml(name.slice(0, 72));
  const safeScore = escapeXml(score);
  const safeCount = escapeXml(String(Math.max(0, Math.trunc(verifiedCount))));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="96" viewBox="0 0 360 96" role="img" aria-label="${safeName} KHUJI verified trust badge">
<rect width="360" height="96" rx="14" fill="#103830" stroke="#103830"/>
<rect width="8" height="96" rx="4" fill="#D0E870"/>
<text x="24" y="29" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#F8F8F0">${safeName}</text>
<rect x="20" y="39" width="206" height="26" rx="13" fill="#D0E870"/>
<text x="28" y="57" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#103830">KHUJI Verified · ★ ${safeScore}</text>
<text x="24" y="82" font-family="Arial,sans-serif" font-size="12" fill="#E8F0E0">${safeCount} verified reviews</text>
<text x="332" y="81" text-anchor="end" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#E8F0E0">khuji.bd</text>
</svg>`;
}
