import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema, createOfferSchema } from "../validation";

describe("signupSchema", () => {
  it("accepts valid signup data", () => {
    const result = signupSchema.safeParse({
      name: "Himanshee",
      email: "himanshee@example.com",
      password: "supersecret123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password under 8 characters", () => {
    const result = signupSchema.safeParse({
      name: "Himanshee",
      email: "himanshee@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed email", () => {
    const result = signupSchema.safeParse({
      name: "Himanshee",
      email: "not-an-email",
      password: "supersecret123",
    });
    expect(result.success).toBe(false);
  });

  it("lowercases and trims the email", () => {
    const result = signupSchema.safeParse({
      name: "Himanshee",
      email: "  HIMANSHEE@Example.com  ",
      password: "supersecret123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("himanshee@example.com");
    }
  });
});

describe("loginSchema", () => {
  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("createOfferSchema", () => {
  it("rejects text that's too short to be a real offer letter", () => {
    const result = createOfferSchema.safeParse({ rawText: "too short" });
    expect(result.success).toBe(false);
  });

  it("rejects text over the 20,000 character cap", () => {
    const result = createOfferSchema.safeParse({ rawText: "a".repeat(20001) });
    expect(result.success).toBe(false);
  });

  it("accepts a reasonably sized offer letter", () => {
    const result = createOfferSchema.safeParse({
      rawText: "This is a sample offer letter with enough characters to pass validation.",
    });
    expect(result.success).toBe(true);
  });
});