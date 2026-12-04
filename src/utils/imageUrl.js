export function getImageCandidates(input) {
  if (typeof input !== "string") return [];
  const raw = input.trim().replace(/^["']|["']$/g, "");
  if (!raw) return [];

  let url = raw.startsWith("//") ? "https:" + raw : raw;
  if (!/^https?:\/\//i.test(url)) {
    if (/^(drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com)\//i.test(url)) {
      url = "https://" + url;
    } else if (/^(\/|\.\/|\.\.\/)/.test(url)) {
      return [url];
    } else {
      return [];
    }
  }

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host === "drive.google.com" || host === "docs.google.com" || host === "drive.usercontent.google.com") {
      const pathMatch = parsed.pathname.match(/\/(?:file|document|spreadsheets|presentation)?\/?d\/([A-Za-z0-9_-]+)/);
      const fileId = pathMatch?.[1] || parsed.searchParams.get("id");
      if (fileId) {
        const id = encodeURIComponent(fileId);
        return [
          `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
          `https://lh3.googleusercontent.com/d/${id}`,
          `https://drive.google.com/uc?export=view&id=${id}`,
        ];
      }
    }
    return [url];
  } catch {
    return [];
  }
}
