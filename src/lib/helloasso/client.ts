import {
  helloAssoApiBase,
  helloAssoOAuthUrl,
  helloAssoOrganizationSlug,
} from "@/lib/helloasso/config";

type TokenCache = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number;
};

let cache: TokenCache | null = null;

function clientCredentials() {
  const clientId = process.env.HELLOASSO_CLIENT_ID?.trim();
  const clientSecret = process.env.HELLOASSO_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("Identifiants HelloAsso manquants");
  }
  return { clientId, clientSecret };
}

async function fetchToken(body: URLSearchParams): Promise<TokenCache> {
  const res = await fetch(helloAssoOAuthUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HelloAsso OAuth ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: string | number;
  };
  const expiresIn = Number(data.expires_in) || 1800;
  cache = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? cache?.refreshToken ?? null,
    expiresAt: Date.now() + expiresIn * 1000 - 60_000,
  };
  return cache;
}

export async function getHelloAssoAccessToken(): Promise<string> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.accessToken;

  const storedRefresh = process.env.HELLOASSO_REFRESH_TOKEN?.trim() || cache?.refreshToken;
  if (storedRefresh) {
    try {
      const refreshed = await fetchToken(
        new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: storedRefresh,
        }),
      );
      return refreshed.accessToken;
    } catch {
      cache = null;
    }
  }

  const { clientId, clientSecret } = clientCredentials();
  const fresh = await fetchToken(
    new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  );
  return fresh.accessToken;
}

export async function helloAssoFetch<T>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const token = await getHelloAssoAccessToken();
  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init?.json !== undefined) {
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
  }
  const res = await fetch(`${helloAssoApiBase()}${path}`, {
    ...init,
    headers,
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HelloAsso API ${res.status} ${path}: ${text.slice(0, 400)}`);
  }
  return res.json() as Promise<T>;
}

export function organizationCheckoutIntentsPath(): string {
  return `/organizations/${encodeURIComponent(helloAssoOrganizationSlug())}/checkout-intents`;
}