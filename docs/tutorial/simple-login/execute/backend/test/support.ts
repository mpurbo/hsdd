import { loadFixtures, type FixtureCase } from "../src/fixtures.ts";

const cases = loadFixtures();

/** The fixture case of login-api@v1 with this name; throws when it is missing. */
export function fixture(name: string): FixtureCase {
  const found = cases.find((c) => c.case === name);
  if (!found) throw new Error(`no fixture ${name}`);
  return found;
}

/** The username and password that a login fixture sends. */
export function credentialsOf(name: string): { readonly username: string; readonly password: string } {
  return fixture(name).request.body as { username: string; password: string };
}

/** The response body of a fixture, typed by the caller. */
export function responseBodyOf<T>(name: string): T {
  return fixture(name).response.body as T;
}
