# Host patches — Skill Hub + Script Vault plugin

These patches/merges apply on top of vanilla v3.8.52.

## ⚠️ Two seam files are FULL REPLACEMENTS, not patches

`scopeEnforcement.ts` and `managementScopes.ts` ship as complete merged files
(vanilla v3.8.52 base + the fork's Skill Hub additions). The original fork
diffs were destructive (they dropped `hasCacheScope` / `buildScopeDenialMessage`
/ `shouldForceScopeEnforcement` that vanilla v3.8.52 added after the fork
point). Do NOT apply the raw fork diff — copy these merged files instead:

- `open-sse/mcp-server/scopeEnforcement.ts` — vanilla + `requiresUnconditionalScopeCheck`
  (write:skills enforced even when the global flag is off) + manage/admin and
  write:skills→read:skills implication rules. Keeps `shouldForceScopeEnforcement`
  and `buildScopeDenialMessage` intact.
- `src/shared/constants/managementScopes.ts` — vanilla + `SKILLS_READ_SCOPE`,
  `SKILLS_WRITE_SCOPE`, `hasSkillsHubScope()`, `resolveSkillsHubRouteLevel()`.
  Keeps `hasCacheScope` / cache scopes intact.

## Minimal seam: MCP tool registration (server.ts)

`open-sse_mcp-server_server.ts.minimal.patch` — 3 imports + array entries +
the registration loop. Apply with `git apply` on a clean vanilla tree.

The registration loop (added before the Plugin Tools section):

```ts
// catalogTools + skillDiscoveryTools are objects keyed by tool name;
// scriptVaultTools is an ARRAY of tool definitions.
const skillHubToolSets: Array<Record<string, any>> = [
  catalogTools,
  skillDiscoveryTools,
  Object.fromEntries(scriptVaultTools.map((t: any) => [t.name, t])),
];
skillHubToolSets.forEach((toolSet) => {
  Object.values(toolSet).forEach((toolDef: any) => {
    server.registerTool(toolDef.name, { description: toolDef.description, inputSchema: toolDef.inputSchema },
      withScopeEnforcement(toolDef.name, async (args, extra) => { /* parse → handler → JSON */ }, toolDef.scopes));
  });
});
```

Also add the three tool sets to `RESERVED_MCP_NAMES` (scriptVaultTools needs
`Object.keys(...reduce(...))` since it is an array).

## Remaining seam patches (verified clean on vanilla v3.8.52)

| Patch file | Purpose |
|---|---|
| `open-sse_mcp-server_audit.ts.patch` | audit-log collection tools |
| `open-sse_mcp-server_toolSearch_register.ts.patch` | tool search registration |
| `src_server_authz_policies_management.ts.patch` | authz policy for management routes |
| `src_shared_constants_sidebarVisibility_sections.ts.patch` | sidebar entry |
| `src_shared_constants_sidebarVisibility_types.ts.patch` | sidebar type |
| `src_shared_validation_settingsSchemas.ts.patch` | skillsEnabled setting |
| `src_lib_db_settings.ts.patch` | skillsEnabled DB default |
| `src_lib_db_compressionCombos.ts.patch` | combo DDL fix (unrelated, verified clean) |
| `src_lib_db_repositories_sqliteComboRepository.ts.patch` | combo repo fix (unrelated, verified clean) |

## Files to COPY (fork-only, no seam needed)

All files under `src/` and `open-sse/` in this package are fork-only — copy
them into the host app at the same paths. No vanilla file at those paths to
conflict. Two files carry local fixes over the raw fork state:

- `src/lib/db/scripts.ts` — `ScriptCreateSchema` now includes `installCount`
  (the INSERT referenced `parsed.installCount` which the schema lacked → TS
  error); logger calls use proper `{ error }` meta instead of a bare string.
- `src/lib/scripts/scriptVault.ts` — logger calls use `{ error }` meta.

## Migrations (renumbered)

| This package | Fork original | Vanilla collision |
|---|---|---|
| `213_script_vault_schema.sql` | 197 | vanilla 197 = proxy_subscription_core_config |
| `214_skill_hub_durable.sql` | 204 | vanilla 204 = llmlingua_service |
| `215_skill_snapshots.sql` | 205 | vanilla 205 = api_key_codex_service_mode |

Copy into host `src/lib/db/migrations/`. The migration runner picks them up
by filename order.

## Dashboard page

`src/app/(dashboard)/dashboard/skill-hub/` — copy into the host app. Vanilla
has no skill-hub page (it has agent-skills). The sidebar entry comes from the
`sidebarVisibility` seam patch.

## Validation record (2026-12-18, beta integration)

Applied to the `feat/beta-atomic-topology` worktree (vanilla v3.8.52 base):
all 9 remaining patches applied clean; the 2 replacement files + minimal
server.ts seam hand-merged; `typecheck:core` clean after fixes; see the
integration commit in the beta worktree.

## Validation record v2 (2026-12-18, beta integration complete)

Applied to the `feat/beta-atomic-topology` worktree (commit 20b2ac076):
- All 9 seam patches applied clean; 2 merged files + requireManagementAuth.ts
  (acceptSkillsScope) + minimal server.ts registration seam hand-merged.
- Lint fixes over raw fork state: scriptVaultTools.ts dead `ownerId`
  assignments removed; scripts.ts unused path imports removed;
  scriptVault.ts unused zod import removed; server.ts registration loop
  typed (no `any` beyond the 3 pre-existing suppressions).
- Test updates: skills-routes.test.ts (snapshotId assertions),
  mcp-tool-count-dedup-6854.test.ts (new tool sets),
  home-provider-topology-live-state.test.ts (window-tick setInterval —
  pre-existing fork staleness where the Nov-9 ProviderTopology change
  added a 30s window tick the Oct-12 test regex still forbade).
- Results: typecheck:core clean; eslint clean; 22 skill-hub tests +
  40 scope-enforcement tests + 26 MCP tests + 167 skills-suite tests
  pass; 3425 vitest tests pass; migration smoke 213-215 OK; 16 MCP
  tools load with correct names.

## i18n note

The sidebar entry (`sidebarVisibility/sections.ts` patch) uses
`i18nKey: "skillHub"` with only a `labelFallback`. Add to
`src/i18n/messages/en.json` under `sidebar`:

```json
"skillHub": "Skill Hub",
```

Without it the sidebar logs `MISSING_MESSAGE: sidebar.skillHub (en)`
(the fork shipped this same gap). Non-en locales fall back to en.
