import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Ajv } from "ajv";
import { contractDir } from "./fixtures.ts";

export type Definition = "loginRequest" | "loginSuccess" | "profile" | "errorBody";

const schema = JSON.parse(readFileSync(join(contractDir, "schema", "login-api.schema.json"), "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addSchema(schema, "login-api");

function run(ref: string, value: unknown): readonly string[] {
  const validate = ajv.getSchema(ref);
  if (!validate) throw new Error(`no schema at ${ref}`);
  return validate(value)
    ? []
    : (validate.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message ?? ""}`);
}

/** Errors of a fixture file against the schema root; empty when it matches. */
export const validateRoot = (fixture: unknown) => run("login-api", fixture);

/** Errors of a body against one definition; empty when it matches. */
export const checkBody = (definition: Definition, body: unknown) =>
  run(`login-api#/definitions/${definition}`, body);
