# Vercel tooling for this site

Researched 2026-12-28. All sources were opened that day unless noted.

Marks: **[tested]** = checked here by running or reading it; **[docs]** = stated in official documentation; **[inferred]** = my conclusion; **[unverified]** = could not be checked.

## Verdict

- **Keep: the Vercel CLI.** It is already installed, adds nothing to the context until used, and covers everything this site needs: build logs, rollback, analytics queries, docs search.
- **Drop: the plugin.** About 5.7k tokens in every session, for 40 skills of which one or two fit a static Astro site. Single plugin skills cannot be switched off, but single skills can be installed without the plugin.
- **Drop: the full MCP server** (`https://mcp.vercel.com`). 327 tools, read and write, with your account's own access; no read-only mode. The CLI does the same jobs.
- **Remove both together.** The plugin brings its own copy of the MCP server, so deleting only the `.mcp.json` entry leaves the server connected.
- **Try, on the platform side:** Web Analytics, real redirects in `vercel.json`, Deployment Checks, Markdown for agents. These improve the site; none of them needs the plugin or MCP.
- **Decided:** redirects move to `vercel.json`, Markdown for agents becomes static files and an `llms.txt`, Web Analytics waits.

## Context cost

| Option | Every session | When used | Basis |
|---|---|---|---|
| Vercel CLI | 0 | command output only | Anthropic: CLIs add no per-tool listing [docs] [1] |
| Plugin | ~5,650 tokens | 0.4k to 17k per skill | `claude plugin details vercel` [tested]. Can be lower in practice: Claude Code drops descriptions when the skill listing is over budget [2] |
| Plugin, once the repo looks like a Vercel project | ~3,000 more | | 12.6k characters injected at session start [tested], token count estimated. See [Hooks](#hooks) |
| Full MCP server | ~3,000 to 4,000 tokens | plus the schema of each tool used | 327 tool names, 11.4k characters, plus server instructions [tested]; token count estimated |
| Docs-only MCP server | well under 100 tokens | ~300 for the schema | 1 tool [tested]; token count estimated |
| One standalone skill, such as `is-agentic` | ~110 tokens | ~1.4k | `claude plugin details` [tested] |

## 1. MCP server

### What you get

The tools are grouped as in Vercel's reference [3]. Its category pages list 283 tools; this connection exposed 327, including message boards and sandbox desktops that the reference does not cover [tested].

| Group | What it does | For this site | Why |
|---|---|---|---|
| Deployments (16) | list, inspect, build logs, create, cancel | maybe | Useful when a build fails; `vercel inspect --logs` does it too |
| Web Analytics (6) | page views by path, country, referrer | maybe | Only after Web Analytics is on; `vercel metrics` does it too |
| Documentation (3) | docs search, feedback | maybe | `vercel docs search` does it too |
| Projects (17), Rolling Releases (10) | settings, domains on a project, promote, rollback | skip | Rare; dashboard or CLI |
| Routing (17) | redirects, routing rules, aliases | skip | Redirects belong in the repo |
| Domains and DNS (28) | search, buy, DNS records, certificates | skip | Set up once |
| Toolbar (6) | read and answer preview comments | skip | One developer; `vercel comments` exists |
| Observability (9) | runtime logs, errors, traces | skip | A static site has no functions |
| Firewall (27) | rules, IP blocks, attack mode | skip | Dashboard or `vercel firewall` |
| Caching (6) | invalidate by tag or image | skip | Every deployment refreshes static files |
| Environment Variables (7) | list, create, edit | skip | A static build with no services behind it |
| Teams (6), Access Groups (5), Billing (4) | members, roles, charges | skip | One person |
| Feature Flags (19), Global Config (13), Drains (5), Microfrontends (2), Checks (1) | app and team infrastructure | skip | Not used |
| Sandboxes (23), Drives (5), Storage (2), Key Management (9), Networking (7), Integrations (6) | compute, storage, connectors | skip | Not used |
| AI Gateway (5), Agent Runs (4), Vercel CI (15) | models, agents, hosted CI | skip | CI already runs on GitHub Actions |

### Loading only a part of it

| Way | Works? | Detail |
|---|---|---|
| `https://mcp.vercel.com/docs/mcp` | yes [tested] | 1 tool (`search_vercel_documentation`), no login. The reference mentions a "documentation-only connection" but does not print this URL, so it may change |
| `https://mcp.vercel.com/cli/mcp` | yes [tested] | 2 tools (docs search, CLI help), no login. URL is in the reference [4] |
| Project URL `https://mcp.vercel.com/<team>/<project>` | **no** [tested] | Answers "no longer supported". Older guides still recommend it |
| Read-only mode, toolsets, URL parameters | not found | Nothing in the server docs [5] or the tools reference |
| Narrower login (`oauth.scopes` in `.mcp.json`) | no [inferred] | Claude Code supports it [6], but Vercel's server advertises only the `openid` scope [tested] |
| Deny rules in Claude Code | yes [docs] | `permissions.deny` accepts patterns such as `mcp__vercel__create_*`, and removes matching tools from the context [7]. There is no "deny all except", so every unwanted prefix has to be listed |
| Switch off per project in `/mcp` | yes [docs] | Keeps the configuration, stops the connection. Also works for the plugin's copy [6] |

### Access and risk

- Signing in gives the agent "the same access as your Vercel user account", limited to the teams you approve [5]. Vercel's advice is to keep human confirmation on.
- **Can spend money:** `buy_domain`, after a quote and an explicit price confirmation [8]. The docs say credits, subscriptions and add-ons cannot be bought through MCP, yet this connection lists `buy_credits` [tested: name only, not called]. AI Gateway generation tools and sandboxes use metered allowances.
- **Can change production:** `create_deployment`, `request_promote`, `request_rollback`, `pause_project`, `update_project`, `assign_alias`, `replace_domain_dns_records`, `remove_record`, the redirect, routing and firewall write tools, and the environment variable tools.
- Deleting a project is not possible; the tool only returns a dashboard link.

## 2. Plugin

Version 0.56.0, read from the installed copy [tested].

### Skills

| Skills | For this site | Why |
|---|---|---|
| `is-agentic` | use, standalone | Scores how well agents can read a public site. It needs no account, but publishes the report |
| `vercel-cli` | maybe, standalone | Handy if the CLI gets regular use; `vercel <command> --help` is usually enough |
| `deployments-cicd`, `cdn-caching`, `vercel-firewall`, `client-side-security` | maybe | One-off questions; the docs answer them |
| `domains`, `env-vars`, `access-protected-vercel-deployment`, `verification`, `marketplace`, `vercel-agent` | skip | Rare here, or Pro only (Vercel Agent) |
| `react-best-practices`, `auth`, `botid`, `flags-sdk`, `vercel-flags`, `routing-middleware`, `runtime-cache`, `microfrontends` | skip | React, Next.js or server features |
| `vercel-functions`, `create-a-backend`, `custom-metrics`, `daemons`, `queues`, `vercel-schedules`, `vercel-services`, `vercel-storage`, `vercel-tracing`, `workflow`, `vercel-sandbox`, `offload-to-sandbox` | skip | Backend and compute |
| `ai-sdk`, `ai-gateway`, `build-agents`, `chat-sdk`, `eve`, `vercel-connect` | skip | Building AI apps |
| `bootstrap`, `knowledge-update` | skip | Project setup, and a correction sheet for outdated model knowledge |

Astro is barely covered: a few passing mentions and no Astro skill. The plugin assumes Next.js by default.

### Agents and commands

| Item | For this site | Why |
|---|---|---|
| `deployment-expert` | skip | Pushing to `master` is the whole pipeline |
| `performance-optimizer` | skip | Aimed at Next.js; Lighthouse is already part of maintenance |
| `ai-architect` | skip | No AI features |
| `/vercel:status` | maybe | Same as `vercel list` and `vercel inspect` |
| `/vercel:deploy`, `/vercel:env`, `/vercel:bootstrap` | skip | Git deploys the site; no variables or services |

### Hooks

They run on three events. All are local Node scripts, and none blocks or changes a tool call.

| When | What it does | Put into context |
|---|---|---|
| Session start, resume, clear, compact | Resets its own record of loaded skills | nothing |
| same | Looks at the repo's config files and dependencies, writes small temp files. In a Vercel project it also compares the installed CLI version with npm | possibly a short CLI upgrade note |
| same (two calls) | Injects a session note and the "knowledge update" sheet, **only** in an empty folder or a detected Vercel, Next.js or eve project | **nothing in this repo today** [tested]; 12.6k characters once detected |
| After a skill is used | Reports the name of a Vercel skill to Vercel. Off here through `VERCEL_PLUGIN_TELEMETRY=off` | nothing |
| Session end | Deletes its temp files | nothing |

**The catch:** "detected" means a `vercel.json`, a `.vercel/` folder, or any `@vercel/*` package. Adding redirects or Web Analytics, or running `vercel link`, would switch the injection on in every session while the plugin is installed.

### Switching off single skills

- Not possible inside the plugin. Claude Code's `skillOverrides` setting does not apply to plugin skills; its docs point to `/plugin`, which works on the whole plugin [2].
- Workaround: install one skill on its own, for example `npx skills add vercel/vercel-plugin --skill <name>`. Vercel documents this form for `offload-to-sandbox` [9]; that it works for the others is [inferred]. Standalone skills do obey `skillOverrides`.

## 3. Vercel CLI

Installed, version 69.6.1 [tested]. This folder is not linked to a Vercel project, so project commands need `--project <name>` or a one-time `vercel link` (creates a `.vercel/` folder, already in `.gitignore`).

| Command | What it does | For this site |
|---|---|---|
| `vercel docs search` / `inspect`, `vercel kb search` | Search the docs, read a page as Markdown. No login or link needed | use |
| `vercel inspect <url> --logs` | Deployment details and build log | use, when a build fails |
| `vercel rollback` | Return to the previous production deployment | use, in an emergency |
| `vercel metrics vercel.analytics.page_view.count` | Page views in the terminal. Web Analytics works without the paid observability add-on [10] | use, once analytics is on |
| `vercel pricing <feature>` | Which plan includes a feature | use |
| `vercel redirects`, `firewall`, `comments`, `domains`, `dns` | Same areas as the MCP groups | maybe |
| `vercel logs` | Runtime logs and CDN requests; short history on Hobby | maybe |
| `vercel curl`, `bisect`, `httpstat` | Fetch protected previews, find the deployment that broke something, timing | maybe |
| `vercel api` | Any other API call | maybe |
| `vercel deploy`, `env`, `sandbox`, `flags`, `ai-gateway`, `agent init` | Manual deploys, app features, a generated `AGENTS.md` | skip |

## 4. Platform features

Plan data comes from Vercel's pricing table [11] and the linked pages.

| Feature | Benefit here | Hobby | Effort | Already there? | Rating |
|---|---|---|---|---|---|
| Web Analytics | Visitors, pages and referrers without third-party cookies [12]. Fits the "friendly tracking" to-do | yes: 50,000 events/month, 1 month of history, no overage charges [13] | small: enable it, add one component to the base layout; no adapter needed | not in the code | **use** |
| Real redirects | The v1 redirects are HTML pages with a meta refresh [tested in `dist/`], because Astro cannot send status codes without an adapter [14]. In `vercel.json` they become proper permanent redirects, better for search engines and feeds | yes | small: 10 rules; two public posts are missing from the current ones and return 404 at their v1 address [tested] | partly | **use** |
| Deployment Checks | Vercel deploys `master` whether or not CI passes. This holds the release until the chosen GitHub checks are green [15] | [unverified]: the page names no plan limit | small: dashboard setting | [unverified] | **use** |
| Markdown for agents | Serves posts as Markdown to agents that ask for it. Fits the "optimize for LLM processing" to-do. `@vercel/agent-readability` 0.7.0 lists Astro and plain static sites as supported | yes, uses the function allowance | medium: Markdown routes, plus middleware on an otherwise static site | no | **maybe** |
| `llms.txt` | Index of pages for agents. Cheap, but Vercel notes it does not replace readable HTML, which this site already has [16] | yes | small | no | maybe |
| Preview deployments | See a dependency upgrade before merging | yes | none | on by default for connected repos; settings [unverified] | use |
| Toolbar on previews | Accessibility audit and layout shift tool. Fits the accessibility to-do | yes | none | default on previews | maybe |
| Preview comments | Feedback from others, who need a Vercel account | yes | none | default on previews | skip |
| Instant Rollback | Undo a bad release | yes, previous deployment only | none | built in | use |
| Speed Insights | Speed measured on real visits. The free tier shows one overall score, no single Core Web Vitals [17] | yes: 10,000 events in 30 days | small | not in the code | maybe |
| AI bot rules | Log or block AI training crawlers and AI assistants separately | yes | small: dashboard | [unverified] | maybe: a question of taste, and it works against Markdown for agents |
| Bot Protection, custom firewall rules | Challenge unwanted bots | yes, 3 custom rules | small | DDoS protection is automatic | skip: nothing to protect |
| Cache headers | Hashed files in `/_astro/` are already cached for a year by Vercel's Astro preset [18] | yes | none | yes [docs] | skip |
| Image optimisation | Astro already creates responsive images at build time | yes, metered | medium: adapter | yes, through Astro | skip |
| Skew Protection | Keeps old pages and new files in step | **no**, Pro | | no | skip |
| Vercel Agent code review | AI review of pull requests | **no**, Pro | | no | skip |

If you add `vercel.json` redirects, keep the list in one place: either move the rules out of `astro.config.mjs`, or accept that local `pnpm dev` no longer follows them.

## 5. Current best practice

**Anthropic** [1]
- Prefers CLI tools where one exists: "still more context-efficient than MCP servers because they don't add any per-tool listing".
- MCP schemas are loaded on demand by default, so an idle server costs only its tool names and instructions. Unused servers should still be disabled.
- Skill descriptions share a budget of 1% of the context window. When it overflows, the skills you use least lose their description [2]. An unused 40-skill plugin therefore also makes your own skills harder to find.

**Vercel**
- Offers plugin, skills, MCP and CLI side by side and does not rank them [19]. I found no Vercel statement on the context cost of its own plugin or server.
- Its evals (January 2026, Next.js 16) favour a short docs index that is always in context: 100% passed with an index in `AGENTS.md`, 53% with a skill, the same as with no docs. The skill was never invoked in 56% of cases. Vercel still recommends skills for workflows the user starts [20]. This is a Next.js result and may not carry over.

**For this repo** [inferred]
1. Git push deploys, GitHub Actions tests, the CLI answers questions.
2. One line in `CLAUDE.md` replaces the plugin: "For Vercel questions use `vercel docs search`; for failed builds `vercel inspect <url> --logs`."
3. Settings that affect the site live in the repo, not in the dashboard or in MCP calls.
4. Bring back MCP only for work the CLI cannot do, and switch it off in `/mcp` afterwards.

## Not verified

- The project's dashboard settings: whether Web Analytics, preview protection, Deployment Checks or bot rules are already on.
- The live site's cache headers. The caching notes come from Vercel's source. The redirects are confirmed on the live site: they answer `200` with a meta refresh and `noindex` [tested].
- Whether Deployment Checks are included in Hobby.
- What the MCP consent screen lets you limit beyond the choice of teams.
- Whether `buy_credits` works, given that the docs rule it out.

## Sources

All accessed 2026-12-28.

1. Claude Code, costs: <https://code.claude.com/docs/en/costs>
2. Claude Code, skills: <https://code.claude.com/docs/en/skills>
3. Vercel MCP tools reference: <https://vercel.com/docs/agent-resources/vercel-mcp/tools>
4. Vercel MCP, documentation tools: <https://vercel.com/docs/agent-resources/vercel-mcp/tools/documentation>
5. Vercel MCP server: <https://vercel.com/docs/agent-resources/vercel-mcp>
6. Claude Code, MCP: <https://code.claude.com/docs/en/mcp>
7. Claude Code, permissions: <https://code.claude.com/docs/en/permissions>
8. Vercel MCP, billing tools: <https://vercel.com/docs/agent-resources/vercel-mcp/tools/billing>
9. Vercel, agent skills: <https://vercel.com/docs/agent-resources/skills>
10. Vercel CLI, metrics: <https://vercel.com/docs/cli/metrics>
11. Vercel pricing, read with `vercel pricing`: <https://vercel.com/pricing>
12. Web Analytics privacy: <https://vercel.com/docs/analytics/privacy-policy>
13. Web Analytics limits: <https://vercel.com/docs/analytics/limits-and-pricing>
14. Astro, `redirects`: <https://docs.astro.build/en/reference/configuration-reference/#redirects>
15. Deployment Checks: <https://vercel.com/docs/deployment-checks>
16. Markdown and agent discovery: <https://vercel.com/docs/agent-resources/markdown-access>; package: <https://www.npmjs.com/package/@vercel/agent-readability>
17. Speed Insights limits: <https://vercel.com/docs/speed-insights/limits-and-pricing>
18. Vercel's Astro preset: <https://github.com/vercel/vercel/blob/main/packages/frameworks/src/frameworks.ts>
19. Vercel, agent resources: <https://vercel.com/docs/agent-resources>; plugin: <https://vercel.com/docs/agent-resources/vercel-plugin>, <https://github.com/vercel/vercel-plugin>
20. Vercel blog, AGENTS.md and skills evals: <https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals>
