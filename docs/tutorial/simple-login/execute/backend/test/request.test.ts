import { describe, it, expect } from "vitest";
import { bearerToken, mediaType, parseLogin } from "../src/request.ts";
import { credentialsOf, fixture } from "./support.ts";

/** The content type and the raw body that a login fixture sends. */
function wire(name: string): { readonly contentType: string | undefined; readonly raw: string } {
  const { request } = fixture(name);
  return { contentType: request.headers["content-type"], raw: request.rawBody ?? JSON.stringify(request.body) };
}

const meHeader = (name: string) => fixture(name).request.headers["authorization"];

describe("media type", () => {
  it("reads the media type without its parameters and in lower case", () => {
    const json = wire("login-ayu").contentType;
    expect(mediaType(json)).toBe("application/json");
    expect(mediaType(`${json}; charset=utf-8`)).toBe("application/json");
    expect(mediaType(json?.replace("json", "JSON"))).toBe("application/json");
    expect(mediaType(undefined)).toBeUndefined();
  });
});

describe("login body", () => {
  it("reads the username and password of login-ayu", () => {
    const { contentType, raw } = wire("login-ayu");
    expect(parseLogin(contentType, raw)).toEqual(credentialsOf("login-ayu"));
  });

  it("counts application/json with parameters, or in another case, as application/json", () => {
    const { contentType, raw } = wire("login-ayu");
    expect(parseLogin(`${contentType}; charset=utf-8`, raw)).toEqual(credentialsOf("login-ayu"));
    expect(parseLogin("Application/JSON", raw)).toEqual(credentialsOf("login-ayu"));
  });

  for (const name of [
    "login-body-not-json",
    "login-form-encoded",
    "login-body-array",
    "login-missing-password",
    "login-empty-username",
    "login-empty-password",
    "login-username-not-string",
  ]) {
    it(`reads nothing from ${name} (VALIDATION_FAILED)`, () => {
      const { contentType, raw } = wire(name);
      expect(parseLogin(contentType, raw)).toBeUndefined();
    });
  }

  it("reads nothing without a content type, or from an empty body", () => {
    const { contentType, raw } = wire("login-ayu");
    expect(parseLogin(undefined, raw)).toBeUndefined();
    expect(parseLogin(contentType, "")).toBeUndefined();
  });

  it("reads nothing from the prototype of an object without the fields", () => {
    const { contentType } = wire("login-ayu");
    const { username, password } = credentialsOf("login-ayu");
    const proto = Object.prototype as Record<string, unknown>;
    proto["username"] = username;
    proto["password"] = password;
    try {
      expect(parseLogin(contentType, "{}")).toBeUndefined();
    } finally {
      delete proto["username"];
      delete proto["password"];
    }
  });

  for (const name of ["login-username-spaces", "login-username-case"]) {
    it(`keeps the username of ${name} exactly as sent (G1)`, () => {
      const { contentType, raw } = wire(name);
      expect(parseLogin(contentType, raw)).toEqual(credentialsOf(name));
    });
  }
});

describe("bearer token", () => {
  it("reads the token after the exact word Bearer and one space", () => {
    expect(bearerToken(meHeader("me-ayu")?.replace("{{token}}", "x"))).toBe("x");
  });

  it("reads nothing from another scheme, a missing header or a lower-case bearer", () => {
    expect(bearerToken(meHeader("me-not-bearer")?.replace("{{token}}", "x"))).toBeUndefined();
    expect(bearerToken(meHeader("me-no-header"))).toBeUndefined();
    expect(bearerToken(meHeader("me-ayu")?.replace("{{token}}", "x").toLowerCase())).toBeUndefined();
  });
});
