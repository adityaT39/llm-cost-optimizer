import { isIPv6 } from "node:net";

/**
 * Identifies a visitor for rate limits. Vercel sets this header itself and
 * replaces anything the client sent, so it can't be faked there.
 */
export function getVisitor(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwardedFor
    .split(",")[0]
    .trim()
    .replace(/^::ffff:(?=\d+\.)/i, "");
  return isIPv6(ip) ? toNetwork(ip) : ip || "unknown";
}

/** One IPv6 user usually controls a whole /64, so we count its first four groups. */
function toNetwork(ip: string): string {
  const [head, tail] = ip.toLowerCase().split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const tailLength = tail ? tail.split(":").length : 0;
    const missing = 8 - groups.length - tailLength;
    groups.push(...Array<string>(missing).fill("0"));
    if (tail) groups.push(...tail.split(":"));
  }
  const network = groups.slice(0, 4).map((group) => parseInt(group, 16));
  return `${network.map((group) => group.toString(16)).join(":")}::/64`;
}
