# Viral open-source AI repos 2025-2026 (subscription-leverage / skill packs)

Research date 2026-11-18. All star numbers come from third-party trackers or GitHub trending snapshots and differ by date; treat as approximate. Several tracker blogs are SEO-driven, and one tracker warns that spike patterns fit both launch campaigns and bought stars ([ghtrending](https://www.ghtrending.com/fastest-growing)).

## 1. Which repos had the fastest star growth in 2025-2026?

### Takeaway
Growth is dominated by agent skill packs and harnesses. Fastest recent: Ponytail, mattpocock/skills, i-have-adhd (Sept 2026); cloudflare/security-audit-skill, T3 Code, Hallmark, Impeccable (Nov 2026). OpenClaw (Nov 2025) is the all-time speed record per a secondary source (200k stars in 84 days).

### Cited Findings
- GitHub trending MONTHLY (fetched 2026-11-18), total stars / stars this month: cloudflare/security-audit-skill 74,977 / +44,314; pingdotgg/t3code 64,464 / +35,748; pbakaus/impeccable 112,413 / +30,177; Nutlope/hallmark 57,108 / +26,594; heygen-com/hyperframes 86,145 / +20,425; Leonxlnx/taste-skill 117,955 / +19,688; HKUDS/DeepTutor 60,195 / +18,753; thedotmack/claude-mem 118,069 / +17,236; anthropics/skills 196,886 / +15,351; AgriciDaniel/claude-seo 30,473 / +11,246; vercel-labs/agent-browser 52,458 / +8,282; anthropics/knowledge-work-plugins 36,470 / +6,565; backnotprop/plannotator 13,179 / +3,475 — [GitHub Trending monthly](https://github.com/trending?since=monthly)
- GitHub trending WEEKLY (same day), total / stars this week: GoogleChrome/modern-web-guidance-src 8,555 / +7,015; meta/astryx 30,298 / +8,700; we-promise/sure (personal finance app) 16,325 / +4,786; ZhuLinsen/daily_stock_analysis 73,174 / +3,653; elementalsouls/Claude-BugHunter 9,871 / +2,508; alibaba/open-code-review 53,945 / +3,675; chrome-devtools-mcp 58,108 / +2,948; tradermonty/claude-trading-skills 6,936 / +2,985; google-labs-code/stitch-skills 10,206 / +1,197; openai/codex-security 14,012 / +2,531; addyosmani/agent-skills 118,730 / +3,884 — [GitHub Trending weekly](https://github.com/trending?since=weekly)
- Sept 2026 30-day gains (Skill Leaderboard via DEV): DietrichGebert/ponytail +30,432 (about 191k now); mattpocock/skills +29,787 (about 324k); ayghri/i-have-adhd +26,258 (61k); cloudflare/security-audit-skill +20,148; obra/superpowers +13,841 (about 317k); cathrynlavery/diagram-design +13,795 (67k); blader/humanizer +13,769 (69k); Graphify-Labs/graphify +9,651 (147k); addyosmani/agent-skills +8,880; pbakaus/impeccable +8,505 — [DEV Community](https://dev.to/kushkrg/top-10-fastest-growing-claude-skill-repos-september-2026-nl8)
- Most-starred repos created in the last 12 months, with creation dates: morluto/rea 451k, 2026-04-14 (reverse-engineer software with agents); openclaw 394k, 2025-11-24; mattpocock/skills 321k, 2026-02-03; ECC 301k, 2026-01-18 (harness for Claude Code/Codex/Cursor); deepseek-harness 279k, 2026-08-13; andrej-karpathy-skills 232k, 2026-01-27 (a single CLAUDE.md); claw-code 195k, 2026-03-31; ponytail 189k, 2026-06-12; ui-ux-pro-max-skill 148k, 2025-11-30; graphify 146k, 2026-04-03 — [agenorit top 100](https://www.agenorit.com.au/insights/top-github-repositories)
- OpenClaw: 200k stars in 84 days; 25,310 stars in one day (Jan 26) — [openclaw.report](https://openclaw.report/news/openclaw-200k-github-stars) (secondary source)
- Weekly movers around Nov 12 (findarepo's own measurements, page says rankings may be wrong): morluto/rea +21k/7d; storytold/craft-anything 29k (+16k); t3code +10k; stablyai/orca +6.9k; heydamir/unslop +5.7k; Nutlope/hallmark +5.3k; yetone/magpie +5.0k; Lee-xeo/Claude-Cage 4.3k (+2.3k in 1 day); janestreet/agent_skills 6.9k (+2.2k in 1 day) — [findarepo digest](https://findarepo.com/digest/2026-11-12/)
- Week of Nov 15: Meta Astryx +13,660 (28.7k); T3 Code +9,668 (61.4k); Elephant-Goldfish model +5,539; Agent Desktop +5,171; Modern Web Guidance +4,363; Billion Context +2,942; HA-MCP +2,348 — [Hyperautomation Labs](https://hyperautomationlabs.co/blog/free-github-repos-for-claude-code-trending-this-week-nov-15)
- Dec 2025 monthly: zai-org/Open-AutoGLM led with +7,985; anthropics/skills fastest relative growth (+19%) — [GitStarClub](https://gitstarclub.com/rankings/2025/12) (via search snippet)

### Inferences
- The 2026 star economy is skills and harness repos from known names or big brands (Cloudflare, Google Chrome, Meta, HeyGen, Anthropic), plus a few meme-premise skills (Ponytail, i-have-adhd).

### Gaps
- No exact launch dates for security-audit-skill, hallmark, impeccable, t3code, claude-seo. No daily star-history curves (star-history.com and OSS Insight not fetched). HN/Reddit/X launch threads not retrieved.

## 2. "Free open-source alternative to <paid SaaS>" repos and size

### Takeaway
Biggest verified: nexu-io/open-design, pitched as the Claude Design / Figma / v0 / Lovable alternative, about 108k stars. The formula "free, open, runs on the agent you already have" works.

### Cited Findings
- nexu-io/open-design: Apache-2.0, local-first, about 108.2k stars, 12.3k forks. Works through Claude Code (`od mcp install claude`), Codex CLI and about 17 other agents (Cursor, Copilot, OpenCode). Outputs prototypes, dashboards, decks (HTML/PDF/PPTX) and HyperFrames MP4. Has a "figma-alternative" topic; README does not name a paid tool — [GitHub](https://github.com/nexu-io/open-design). Earlier claim of 57.4K stars 8 weeks after first commit — [Augment Code](https://www.augmentcode.com/learn/open-design-claude-design-alternative) (single vendor-ish source)
- OpenCoworkAI/open-codesign: MIT, Electron; README names Claude Design, v0, Lovable, Bolt.new and Figma AI as alternatives; one-click import of Claude Code/Codex API key; ChatGPT Plus/Codex subscription sign-in; release dated 2026-04-23 — [GitHub](https://github.com/opencoworkai/open-codesign)
- lidge-jun/opencodex: gateway that lets Codex CLI / Claude Code use other LLMs (Gemini, Grok, DeepSeek, Ollama). Not a subscription bridge — [GitHub](https://github.com/lidge-jun/opencodex)
- Press angle examples: XDA "I replaced Claude Design with this open-source tool, and I'm not paying for design software again", daily.dev "Claude design but free and open source" — [XDA](https://www.xda-developers.com/replaced-claude-design-open-source-tool-not-paying-design-software/), [daily.dev](https://daily.dev/posts/claude-design-but-free-and-open-source-cimmalalw)
- we-promise/sure: open-source personal finance app, 16.3k stars, +4.8k this week — [Trending weekly](https://github.com/trending?since=weekly) (that it replaces Mint/YNAB is my inference)
- heygen-com/hyperframes: write HTML, render video, built for agents; 86k stars, +20k this month — [Trending monthly](https://github.com/trending?since=monthly)
- milind-soni/OpenMausBot: open-source Grok bot alternative with a VM, 22k (+9k in 7d) — [findarepo](https://findarepo.com/digest/2026-11-12/)

### Inferences
- "[Anthropic product] but free and open" (Claude Design, Cowork, Claude Code) rides each official launch's news cycle.

### Gaps
- Show HN/Reddit launch evidence for Open Design not found. Many "alternative" claims come from the repos' own or vendor pages.

## 3. Skill packs / plugins that replace a paid professional

### Takeaway
Verticals that hit: security audit, SEO, UI design critique, trading/stocks, bug bounty, video/ffmpeg, text humanizing, diagrams, reverse engineering.

### Cited Findings
- cloudflare/security-audit-skill: "turns your agent into a security auditor"; multi-phase audit with independently verified machine-readable findings; install `npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit`; 75k stars, 5k forks, only 14 commits; no demo, just example prompts; claim "a single run found roughly half of the vulnerabilities that repeated runs found in total"; no paid product named — [GitHub](https://github.com/cloudflare/security-audit-skill)
- AgriciDaniel/claude-seo: "Rank in Google, get cited by AI"; "Free, open-source SEO audits inside Claude Code"; full audit in 10-15 min; 26-29 sub-skills and 19-20 agents (README is inconsistent); compares to SEO software at $99-$999/month and agencies at $2k-$15k+ per project; install `/plugin marketplace add AgriciDaniel/claude-seo`; GIF demos plus a under-4-minute YouTube tour; 30.5k stars — [GitHub](https://github.com/AgriciDaniel/claude-seo)
- openai/codex-security: CLI + TS SDK to find, validate and fix vulnerabilities, 14k stars — [Trending weekly](https://github.com/trending?since=weekly)
- elementalsouls/Claude-BugHunter: Claude Code skill bundle for bug hunting / red team, 9.9k stars — same page
- tradermonty/claude-trading-skills: market analysis, charting, screening, strategy; 6.9k stars; +707 on Nov 16 — [Trending weekly](https://github.com/trending?since=weekly), [note.com daily](https://note.com/fujimotec/n/n64766439579a?hl=en)
- ZhuLinsen/daily_stock_analysis: LLM stock analysis across markets with scheduled runs, 73k stars — [Trending weekly](https://github.com/trending?since=weekly)
- Nutlope/hallmark, pbakaus/impeccable, Leonxlnx/taste-skill, ui-ux-pro-max-skill: design skills that avoid generic AI-looking output — [Trending monthly](https://github.com/trending?since=monthly)
- blader/humanizer: edits AI text to remove tells, +13.8k in Sept; cathrynlavery/diagram-design: branded HTML/SVG diagrams, 67k — [DEV](https://dev.to/kushkrg/top-10-fastest-growing-claude-skill-repos-september-2026-nl8)
- FFmpeg Skill: 42 ready commands (cuts, captions, silence removal, vertical video), runs locally, 5.9k; Claude Video `/watch` command, 20.9k; NVIDIA SkillSpector scans skills for malicious intent, free no key, 26k; Claude Code Game Studios: one-sentence idea to playable browser game, 39.5k — [Hyperautomation Labs](https://hyperautomationlabs.co/blog/free-github-repos-for-claude-code-trending-this-week-nov-15)
- anthropics/knowledge-work-plugins: plugins for Claude Cowork knowledge workers, 36k — [Trending monthly](https://github.com/trending?since=monthly)
- Behavior skills: Ponytail ("the best code is the code you never wrote"), i-have-adhd (concise action-first answers), andrej-karpathy-skills (one CLAUDE.md) — [DEV](https://dev.to/kushkrg/top-10-fastest-growing-claude-skill-repos-september-2026-nl8), [agenorit](https://www.agenorit.com.au/insights/top-github-repositories)

### Inferences
- Replace-a-professional skills (SEO, security, design, trading) anchor against agency or tool cost; trusted brands (Cloudflare, Google, NVIDIA, Meta) skip the demo.
- No legal or accounting skill pack appeared in the top trending lists I saw (not proof none exists).

### Gaps
- No verified data on legal/accounting skill repos. Paid products replaced are mostly not named by the repos.

## 4. What READMEs and launches did to grab attention

### Takeaway
One-line pitch, one-command install, price anchor; demos are optional when the author name carries trust.

### Cited Findings
- security-audit-skill: no demo, 14 commits, still 75k stars via Cloudflare brand — [GitHub](https://github.com/cloudflare/security-audit-skill)
- claude-seo: price anchors, GIFs plus video, three-line plugin install — [GitHub](https://github.com/AgriciDaniel/claude-seo)
- Growth reasons per DEV article (author opinion, not data): Ponytail's playful premise; Pocock's reputation; scannable ADHD-style answers; Cloudflare trust; Bakaus and Osmani authority — [DEV](https://dev.to/kushkrg/top-10-fastest-growing-claude-skill-repos-september-2026-nl8)
- Open Design: named-competitor positioning and 21-CLI support — [Augment](https://www.augmentcode.com/learn/open-design-claude-design-alternative)
- T3 Code: "drive the agents already on your computer (Claude Code, Codex, Cursor) and approve steps from your phone", MIT — [Hyperautomation Labs](https://hyperautomationlabs.co/blog/free-github-repos-for-claude-code-trending-this-week-nov-15)

### Inferences
- Repeating hooks: (1) "free open-source X" naming a paid X, (2) "use the agent you already pay for", (3) single-command install, (4) personality/meme premise, (5) borrowed authority, (6) concrete numbers (42 commands, 26 sub-skills, 10-15 min audit).

### Gaps
- Actual HN/Reddit/X launch posts not retrieved.

## 5. Subscription Terms-of-Service constraint

### Takeaway
Contested. Anthropic blocked subscription OAuth in third-party harnesses in 2026; one source reports a later reversal. Safe framing: skills/plugins run inside the subscriber's own Claude Code/Codex for their own work, never a backend serving third parties or a resold proxy.

### Cited Findings
- Jan 9 2026 server-side block of subscription OAuth outside the Claude Code CLI; Feb 20 terms update; Apr 4 enforcement with OpenClaw hit first — [MindStudio](https://www.mindstudio.ai/blog/anthropic-openclaw-ban-oauth-authentication), [AlternativeTo](https://alternativeto.net/news/2026/2/anthropic-officially-bans-using-subscription-authentication-for-third-party-claude-use)
- An Oct 2026 source says the ban was lifted May 13, 2026 and an Agent SDK credit scheme paused June 15 — [BetterClaw](https://www.betterclaw.io/blog/openclaw-anthropic-subscription-ban); not confirmed against an Anthropic primary page, other sources only describe the April enforcement
- OpenClaw added Codex OAuth so a ChatGPT subscription works; DataCamp says OpenAI partnered with OpenCode — [Kersai](https://kersai.com/anthropic-killed-third-party-claude-access-heres-every-workaround-that-still-works/), [DataCamp](https://www.datacamp.com/blog/claude-code-alternatives) (unverified)

### Inferences
- Skill packs and plugins are ToS-safe because they run inside the official CLI; wrappers that extract OAuth tokens are the risky class.

### Gaps
- Anthropic's current legal terms not read directly; verify before building anything that routes subscription calls.
