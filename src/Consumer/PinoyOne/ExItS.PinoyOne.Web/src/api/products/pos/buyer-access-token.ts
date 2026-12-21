/** In-memory POS bearer from session grant only — never persisted in browser storage. */
let inMemoryAccessToken: string | null = null;
/** Bumped whenever the token is cleared so grants requested for an earlier session are dropped. */
let generation = 0;

export function setBuyerAccessToken(token: string | null): void {
  inMemoryAccessToken = token?.trim() ? token.trim() : null;
}

export function getBuyerAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function clearBuyerAccessToken(): void {
  inMemoryAccessToken = null;
  generation += 1;
}

export function buyerAccessTokenGeneration(): number {
  return generation;
}
