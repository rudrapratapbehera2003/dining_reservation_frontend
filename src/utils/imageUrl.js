export function getImageCandidates(input) {
  if (typeof input !== "string") return [];
  const raw = input.trim().replace(/^["']|["']$/g, "");
  if (!raw) return [];
  let url = raw.startsWith("//") ? "https:" + raw : raw;
  if (!/^https?:\/\//i.test(url)) return [];

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host === "drive.google.com" || host === "docs.google.com" || host === "drive.usercontent.google.com") {
      const pathMatch = parsed.pathname.match(/\/(?:file|document|spreadsheets|presentation)?\/?d\/([A-Za-z0-9_-]+)/);
      const fileId = pathMatch?.[1] || parsed.searchParams.get("id");
      if (fileId) {
        return [
          `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`,
          `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}`,
          `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}`,
        ];
      }
    }
    if (host === "lh3.googleusercontent.com" || host.endsWith(".googleusercontent.com")) return [url];
    return [url];
  } catch {
    return [];
  }
}
