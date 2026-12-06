function getServerOrigin(configuredUrl: string | undefined) {
  if (!configuredUrl) return null;

  try {
    const url = new URL(configuredUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const serverOrigin = getServerOrigin(process.env.NEXT_PUBLIC_HTTP_SERVER);
