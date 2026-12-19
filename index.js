/**
 * skill-hub — runtime plugin entry (dependency-free status probe).
 *
 * This package is a SOURCE-TREE artifact, not a sandboxed-runtime plugin.
 * Skill Hub adds App Router routes (src/app/api/skills/*, scripts/*), a
 * dashboard page, DB migrations, and 16 MCP tools — none of which the
 * child-process plugin runtime can host. On the celesrenata fork it ships
 * COMPILED-IN (listed in src/lib/plugins/builtinExtensions.ts with its own
 * /dashboard/skill-hub control page and the skillsEnabled service gate).
 *
 * On a VANILLA build, install by vendoring the source tree and applying
 * host/patches/ (see host/patches/README.md), then the skill-hub page and
 * MCP tools are live. This runtime entry only reports that contract so the
 * marketplace install is honest instead of silently inert.
 */

export default {
  name: "skill-hub",

  onActivate(payload) {
    console.log(
      `[skill-hub] activated (v${payload?.version ?? "?"}) — source-tree artifact. ` +
        `On this fork it is compiled-in (dashboard: /dashboard/skill-hub, gate: settings.skillsEnabled). ` +
        `On vanilla: vendor src/ + open-sse/ and apply host/patches/ to enable the skill routes + MCP tools.`
    );
  },

  onDeactivate(payload) {
    console.log(`[skill-hub] deactivated (v${payload?.version ?? "?"})`);
  },
};
