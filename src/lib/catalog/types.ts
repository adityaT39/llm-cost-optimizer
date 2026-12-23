export const PROVIDERS = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Together AI",
} as const;

export type ProviderId = keyof typeof PROVIDERS;

/** All prices are US dollars per 1 million tokens. */
export interface TokenPrice {
  input: number;
  output: number;
}

export interface CachePrice {
  /** Input tokens read from the cache. */
  read: number;
  /** Input tokens stored on a cache miss. Equals the input price where storing is free. */
  write: number;
  /** Shorter prefixes are never cached. */
  minTokens: number;
  /** How long an unused entry is assumed to last. */
  lifetimeMinutes: number;
  sourceUrl: string;
  note?: string;
}

export interface BatchPrice extends TokenPrice {
  sourceUrl: string;
  note?: string;
}

export interface Model {
  id: string;
  provider: ProviderId;
  name: string;
  /** "older" models can be chosen as the current model but are never recommended. */
  size: "flagship" | "mid-tier" | "smallest" | "older";
  price: TokenPrice;
  cache: CachePrice | null;
  batch: BatchPrice | null;
  sourceUrl: string;
  /** The day the prices were read from the source, as YYYY-MM-DD. */
  checkedOn: string;
  /** Set once the provider has announced a shutdown date, as YYYY-MM-DD. */
  shutsDownOn?: string;
  note?: string;
}
