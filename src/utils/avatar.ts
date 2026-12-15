/**
 * Menghasilkan inisial maksimal 2 huruf dari nama lengkap.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Menghasilkan foto selfie ilustratif SVG Data URL untuk data dummy atau mode simulasi kamera.
 */
export function generateMockSelfieDataUrl(
  name: string,
  timestampLabel: string,
  accentColor: string = '#2563eb'
): string {
  const initials = getInitials(name);
  const safeName = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeTime = timestampLabel.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="55%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="${accentColor}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="360" fill="url(#bg)"/>
    <circle cx="400" cy="60" r="95" fill="rgba(255,255,255,0.06)"/>
    <circle cx="65" cy="300" r="110" fill="rgba(255,255,255,0.05)"/>
    <!-- Silhouette Portrait -->
    <circle cx="240" cy="136" r="52" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
    <path d="M148 286 C148 228 188 198 240 198 C292 198 332 228 332 286 Z" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
    <text x="240" y="150" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="36" font-weight="700" fill="#ffffff">${initials}</text>
    <!-- Watermark Bar -->
    <rect x="16" y="294" width="448" height="50" rx="10" fill="rgba(15,23,42,0.72)"/>
    <circle cx="36" cy="319" r="5" fill="#22c55e"/>
    <text x="50" y="315" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#f8fafc">${safeName}</text>
    <text x="50" y="333" font-family="Inter, Arial, sans-serif" font-size="11" fill="#cbd5e1">HadirKu Verified Selfie • ${safeTime}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
