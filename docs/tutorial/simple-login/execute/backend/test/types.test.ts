import { describe, it, expectTypeOf } from "vitest";
import type { Account, Session, SignInOutcome, LoginSuccess, Profile, ErrorBody } from "../src/types.ts";

describe("types", () => {
  it("shapes domain and answer types", () => {
    expectTypeOf<Session>().toEqualTypeOf<{ readonly userId: string; readonly expiresAt: Date }>();
    expectTypeOf<Account>().toHaveProperty("id").toBeString();
    expectTypeOf<LoginSuccess["tokenType"]>().toEqualTypeOf<"Bearer">();
    expectTypeOf<Profile>().toHaveProperty("memberSince").toBeString();
    expectTypeOf<ErrorBody["error"]["code"]>().toEqualTypeOf<"VALIDATION_FAILED" | "INVALID_CREDENTIALS" | "UNAUTHORIZED">();
    expectTypeOf<SignInOutcome["tag"]>().toEqualTypeOf<"session" | "VALIDATION_FAILED" | "INVALID_CREDENTIALS">();
  });
});
