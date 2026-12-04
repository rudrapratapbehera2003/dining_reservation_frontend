import { useEffect, useMemo, useState } from "react";
import { getImageCandidates } from "../utils/imageUrl";

export default function SmartImage({ src, alt = "", fallback = "", className = "", style, ...props }) {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setAttempt(0); }, [src]);
  const source = candidates[attempt] || (attempt === candidates.length ? fallback : "");
  if (!source) {
    return <div className={className} role="img" aria-label={alt || "Image unavailable"} style={{ ...style, display: "flex", alignItems: "center", justifyContent: "center", background: "#eee9df", color: "#6b746e", fontSize: "0.78rem" }}>Image unavailable</div>;
  }
  return <img key={source} src={source} alt={alt} className={className} style={style} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setAttempt((current) => current + 1)} {...props} />;
}
