import { useEffect, useState } from "react";
import { defaults, loadContent, type ContentMap } from "@/lib/salon";
export function useSalonContent() {
  const [content, setContent] = useState<ContentMap>(defaults);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      void loadContent().then((next) => { if (active) setContent(next); }).catch(() => undefined);
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, []);
  return content;
}
