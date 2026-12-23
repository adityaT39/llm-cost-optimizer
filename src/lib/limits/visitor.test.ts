import { describe, expect, it } from "vitest";
import { getVisitor } from "./visitor";

const visitorFrom = (forwardedFor?: string) =>
  getVisitor(
    new Request("http://localhost", {
      headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {},
    }),
  );

describe("getVisitor", () => {
  it.each([
    ["an IPv4 address", "203.0.113.7", "203.0.113.7"],
    ["the first address in a list", "203.0.113.7, 10.0.0.1", "203.0.113.7"],
    ["IPv4 written as IPv6", "::ffff:203.0.113.7", "203.0.113.7"],
    ["no address", undefined, "unknown"],
  ])("reads %s", (_, header, visitor) => {
    expect(visitorFrom(header)).toBe(visitor);
  });

  it("counts a whole IPv6 network as one visitor", () => {
    const network = "2001:db8:0:12::/64";
    expect(visitorFrom("2001:db8:0:12::1")).toBe(network);
    expect(visitorFrom("2001:DB8:0:12:a:b:c:d")).toBe(network);
    expect(visitorFrom("2001:db8:0:13::1")).not.toBe(network);
    expect(visitorFrom("2001:db8::1")).toBe("2001:db8:0:0::/64");
  });
});
