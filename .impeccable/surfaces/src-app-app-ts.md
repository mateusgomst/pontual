---
version: 1
slug: "src-app-app-ts"
primary_target: "src/app/app.ts"
related_targets: []
---

# Surface brief: app shell (Hoje, Histórico, Calculadora, Configurações)

Mode: Operate. Build path: code-led. FORM: canon (category standard), seed:ab8b8cc0f29f2cd4.
Quality bar: Linear and Vercel product UI (picked by the user).

## Direction contract

THESIS: A calm, high-contrast SaaS tool that answers "when can I leave and how is my bank of hours" in one glance. It refuses dashboards of identical KPI cards: the exit time leads and the rest supports it.
OWN-WORLD: Vercel-like near-white canvas (#fafafa / #fff), ink #171717, 1px hairlines #ebebeb, one Linear-lavender accent (#5b5bd6) for primary action, focus and selection only. Inter Variable with tabular figures everywhere numbers live; tight negative tracking on headings. Radius 8px controls / 12px panels. Dark theme mirrors with graphite surfaces.
STORY: The dev opens Hoje, sees the predicted exit large, clicks Bater ponto, closes the tab. Weekly, opens Histórico to check the month and the bank.
FIRST VIEWPORT: sidebar nav + bank of hours; page title with date nav; predicted exit as the dominant number with remaining time and day ruler; periods editor with Bater ponto; this week list.
SIGNATURE: the day ruler, a thin 24h track where each period is drawn as a bar and the jornada target with its ±tolerance band is marked, updating live as you type.
RISK: Looking like any SaaS template; mitigated by precision in numbers, ruler and states (empty, incomplete, off day, corrupt storage).
