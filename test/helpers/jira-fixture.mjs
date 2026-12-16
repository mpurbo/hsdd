// A synthetic spec tree in a temp directory for the hsdd-jira tests.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const write = (root, rel, content) => {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
};

const nodeHeader = (id, name, purpose, extra = "") => `# ${id}: ${name}

## Node

- **Kind:** leaf-parent
- **Purpose:** ${purpose}
- **Owns:** its own surface
- **Does not own:** anything else
- **Consumes:** none
- **Produces:** none
${extra}- **Sources:** none
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** fixtures

## Overview

The ${name} node of the fixture.
`;

const phase = (id, name, { scope, produces = "none", governed = "", status = "", deps = "none", tier = "gate-only", gate = "node default" }) => `### ${id}: ${name}

- **Consumes:** none
- **Produces:** ${produces}
${governed ? `- **Governed by:** ${governed}\n` : ""}${status ? `- **Status:** ${status}\n` : ""}- **Scope:** ${scope}
- **Size estimate:** ~3 files (~100 lines), <= 4 tasks
- **Gate:** ${gate}
- **Verification:** it works as stated
- **Review tier:** ${tier}
- **Dependencies:** ${deps}
`;

const table = (rows) => `| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
${rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}
`;

const verification = (id, name, reviewer) => `# Verification: ${id}: ${name}

## Commands to run
npm test

## Observed
2026-12-02: ran npm test, 12 passed.

## Sign-off
- **Reviewer / date:** ${reviewer}
`;

export function jiraTree({ rootId = "shop", method = "vanilla" } = {}) {
  const root = mkdtempSync(join(tmpdir(), "hsdd-jira-"));
  const api = `${rootId}.api`;
  const web = `${rootId}.web`;
  write(root, "hsdd/conventions.md", `# Project Conventions\n\n**Coding method:** \`${method}\`\n`);
  write(root, `hsdd/spec/${rootId}.md`, `# ${rootId}: Shop

## Node

- **Kind:** root
- **Purpose:** sell goods to customers online
- **Owns:** everything
- **Does not own:** payments
`);
  write(root, `hsdd/spec/${api}.md`, `${nodeHeader(api, "Order API", "create, read and export orders over HTTP")}
## Phase Plan

**Default gate:** \`npm test\`

${table([
    [`${api}.1`, "Order types and store", "gate-only", "~4 files, <= 4 tasks", "none"],
    [`${api}.2`, "Order endpoints", "full-review", "~6 files, <= 7 tasks", `${api}.1`],
    [`${api}.3`, "Order export", "gate-only", "~2 files, <= 2 tasks", `${api}.2`],
    [`${api}.4`, "Order audit", "spot-check", "~3 files, <= 3 tasks", `${api}.1`],
  ])}
${phase(`${api}.1`, "Order types and store", { scope: "order types and an in-memory store" })}
${phase(`${api}.2`, "Order endpoints", { scope: "the HTTP endpoints for orders", produces: "[order-api@v1]", governed: "[ADR-001]", deps: `${api}.1`, tier: "full-review", gate: "node default plus contract replay" })}
${phase(`${api}.3`, "Order export", { scope: "the CSV export of orders", status: "dropped (2026-12-01, cut)", deps: `${api}.2` })}
${phase(`${api}.4`, "Order audit", { scope: "the audit trail of orders", deps: `${api}.1`, tier: "spot-check" })}`);
  write(root, `hsdd/spec/${web}.md`, `${nodeHeader(web, "Storefront", "the storefront screens")}
## Phase Plan

**Default gate:** \`npm run check\`

${table([
    [`${web}.1`, "Cart as merged (retro)", "gate-only", "~3 files, <= 3 tasks", "none"],
    [`${web}.2`, "Checkout page", "spot-check", "~4 files, <= 4 tasks", `${web}.1, ${api}.2`],
  ])}
${phase(`${web}.1`, "Cart as merged (retro)", { scope: "the cart as it was merged" })}
${phase(`${web}.2`, "Checkout page", { scope: "the checkout page, contingent (OQ1) on the payment answer", deps: `${web}.1, ${api}.2`, tier: "spot-check" })}`);
  write(root, `hsdd/verify/${api}.4.verification.md`, verification(`${api}.4`, "Order audit", "Dewi, 2026-12-02"));
  write(root, `hsdd-context/${method}/${api}.2.md`, `# Current Phase: ${api}.2\n`);
  write(root, `hsdd-context/${api}.2.md`, `# Current Phase: ${api}.2 (generic)\n`);
  write(root, `hsdd-context/${web}.2.md`, `# Current Phase: ${web}.2\n`);
  return root;
}
