# CLAUDE.md

## Start here

**Read [CONTEXT.md](CONTEXT.md) first** — it defines the session protocol: get current state from [docs/STATE.md](docs/STATE.md) + the latest log in `docs/logs/`, and **always write a change log + update STATE.md before ending a session**. Architecture rules in [RULES.md](RULES.md), business rules in [DOMAIN.md](DOMAIN.md).

## Design Context

This project has [PRODUCT.md](PRODUCT.md) (strategy) and [DESIGN.md](DESIGN.md) (visual system, seed) at the root. Read them before any design/frontend work.

- **Register:** product (app UI/tool, not marketing).
- **Users:** anyone affected by the Brazilian tax reform ("reforma tributária") — from laypeople to accountants and internal fiscal teams.
- **Purpose:** analysis/simulation of tax reform impact, plus monitoring of legislative updates.
- **Personality:** confiável e sóbrio (trustworthy, sober), claro e didático (clear, didactic).
- **Palette (seed):** burnt terracotta primary + deep petrol accent (reserved for "this changed") on pure white — deliberately not government-portal blue, not fintech-dashboard gradient, not cream/beige.
- **Type:** Fraunces (display) + Source Sans 3 (body) + JetBrains Mono (tabular numeric/tax values).

Full strategic principles and design rules live in the source files above; don't duplicate them here — read them.
