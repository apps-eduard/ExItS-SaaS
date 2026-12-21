/** In-memory POS bearer from session grant only — never persisted in browser storage. */
let inMemoryAccessToken: string | null = null;

export function setBuyerAccessToken(token: string | null): void {
  inMemoryAccessToken = token?.trim() ? token.trim() : null;
}

export function getBuyerAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function clearBuyerAccessToken(): void {
  inMemoryAccessToken = null;
}
