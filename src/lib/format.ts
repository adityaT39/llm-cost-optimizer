/** Cents only matter on small amounts: $0.42, $7.30, $1,749. */
export function formatMoney(dollars: number): string {
  if (dollars > 0 && dollars < 0.01) return "<$0.01";
  const showCents = dollars !== 0 && Math.abs(dollars) < 10;
  const digits = showCents ? 2 : 0;
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** A price per million tokens, such as $0.105 or $2.50. */
export function formatTokenPrice(dollars: number): string {
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export const formatCount = (value: number) => value.toLocaleString("en-US");

/** Rounds down, so a saving is never overstated: 99.6% shows as 99%. */
export const formatPercent = (share: number) => `${Math.floor(share * 100)}%`;
