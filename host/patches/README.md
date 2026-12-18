# Host patches — Skill Hub + Script Vault plugin

These patches apply on top of vanilla v3.8.52. The `server.ts` patch is the
full fork diff (1055 lines) but only ~30 lines are skill/vault-related —
the rest is unrelated MCP refactoring from the fork. The **minimal seam** is
documented below; apply the minimal seam for a clean vanilla base.

## Minimal seam: MCP tool registration (server.ts)

Add 3 imports + 3 array entries (the ONLY changes needed for tool registration):

```ts
// After line 91 (import { agentSkillTools } ...):
import { catalogTools } from "./tools/catalogTools.ts";
import { skillDiscoveryTools } from "./tools/skillDiscoveryTools.ts";
// After line 101 (import { localCorpusTools } ...):
import { scriptVaultTools } from "./tools/scriptVaultTools.ts";

// In the countUniqueMcpTools call (after agentSkillTools,):
  catalogTools,
  skillDiscoveryTools,
// And after localCorpusTools,:
  scriptVaultTools,
```

The tool files themselves ship in this package under
`open-sse/mcp-server/tools/` — copy them into the host's
`open-sse/mcp-server/tools/`.

## Full seam patches (fork diff, for reference)

| Patch file | Lines | Skill-related |
|---|---|---|
| `open-sse_mcp-server_server.ts.patch` | 1055 | ~30 (registration + audit wiring) |
| `open-sse_mcp-server_scopeEnforcement.ts.patch` | 93 | write:skills scope enforcement |
| `open-sse_mcp-server_toolSearch_register.ts.patch` | 43 | tool search registration |
| `src_shared_constants_managementScopes.ts.patch` | 72 | management scope constants |
| `src_server_authz_policies_management.ts.patch` | 44 | authz policy for management routes |
| `src_shared_validation_settingsSchemas.ts.patch` | 157 | skillsEnabled setting |
| `src_lib_db_settings.ts.patch` | 49 | skillsEnabled DB default |
| `src_shared_constants_sidebarVisibility_sections.ts.patch` | 45 | sidebar entry |
| `src_shared_constants_sidebarVisibility_types.ts.patch` | 20 | sidebar type |
| `src_lib_db_compressionCombos.ts.patch` | 23 | combo DDL fix (unrelated) |
| `src_lib_db_repositories_sqliteComboRepository.ts.patch` | 22 | combo repo fix (unrelated) |
| `open-sse_mcp-server_audit.ts.patch` | 10 | audit-log collection tools |

## Files to COPY (fork-only, no seam needed)

All files under `src/` and `open-sse/` in this package are fork-only — copy
them into the host app at the same paths. No vanilla file at those paths to
conflict.

## Migrations (renumbered)

| This package | Fork original | Vanilla collision |
|---|---|---|
| `213_script_vault_schema.sql` | 197 | vanilla 197 = proxy_subscription_core_config |
| `214_skill_hub_durable.sql` | 204 | vanilla 204 = llmlingua_service |
| `215_skill_snapshots.sql` | 205 | vanilla 205 = api_key_codex_service_mode |

Copy into host `src/lib/db/migrations/`. The migration runner picks them up
by filename order (213 < 214 < 215 < vanilla 212+).

## Dashboard page

`src/app/(dashboard)/dashboard/skill-hub/` — copy into the host app. Vanilla
has no skill-hub page (it has agent-skills). The sidebar entry comes from the
`sidebarVisibility` seam patch.
