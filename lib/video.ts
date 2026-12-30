export function getSafeVideoEmbedUrl(rawUrl: string): {
  kind: "youtube" | "loom" | "external";
  embedUrl: string | null;
  href: string;
} | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  // YouTube
  if (host === "youtube.com" || host === "m.youtube.com") {
    if (parsed.pathname === "/watch") {
      const id = parsed.searchParams.get("v");
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
          href: parsed.toString(),
        };
      }
    }
    if (parsed.pathname.startsWith("/embed/")) {
      const id = parsed.pathname.split("/")[2];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
          href: parsed.toString(),
        };
      }
    }
    if (parsed.pathname.startsWith("/shorts/")) {
      const id = parsed.pathname.split("/")[2];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
          href: parsed.toString(),
        };
      }
    }
  }

  if (host === "youtu.be") {
    const id = parsed.pathname.replace(/^\//, "").split("/")[0];
    if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
      return {
        kind: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
        href: parsed.toString(),
      };
    }
  }

  // Loom
  if (host === "loom.com") {
    const match = parsed.pathname.match(/^\/(share|embed)\/([a-zA-Z0-9]{20,40})/);
    if (match) {
      return {
        kind: "loom",
        embedUrl: `https://www.loom.com/embed/${match[2]}`,
        href: parsed.toString(),
      };
    }
  }

  return {
    kind: "external",
    embedUrl: null,
    href: parsed.toString(),
  };
}
