---
title: "Designing Clan Chronicle's Numbers and Loops: Growth, Deadlines, and Replay Variety"
seoTitle: "Clan Chronicle Numerical Design: Growth & Deadlines"
description: "Inside Clan Chronicle's numerical skeleton: four nested clocks that build deadline tension, compounding human/asset/DNA growth, and six eras, talent resonances, and challenge modifiers that keep fresh runs varied."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
type: case-study
draft: false
tags: [game-dev, systems-design, data, product]
translationKey: 2027/01/clan-chronicle-numerical-design
primaryQuery: "family sim game numerical design"
searchIntent: compare
relatedQueries:
  - "strategy sim deadline goal design"
  - "roguelite meta progression math"
  - "Clan Chronicle numerical design"
---

Most life and family simulation games drift into one of two failure modes around the thirty-minute mark, roughly your first two generations and your first big town exam.

Either they feel aimless — clicking chores, raising kids, and buying shops with no real reason to finish anything by a given year — or they slam you with an opaque difficulty cliff that wipes out your reputation and cash overnight.

While tuning [Clan Chronicle](/en/projects/2027/01/clan-chronicle/), I kept coming back to three player-facing questions:

1. **Growth:** how do you make it unmistakably clear that this generation stands taller than the last?
2. **Urgency:** how do you make the player think, *"I have to finish this before Year X"*, instead of lazily advancing turns?
3. **Replay variety:** after winning or crashing out, why start over, and how does the next run play differently?

*Units note: amounts use the internal base currency (converted per era on screen); **reputation runs on a 0–100 point scale** everywhere below (`50 pts`, `72 pts`); **core stats** mean Intellect, Strength, and Charm; **Apples** are a scarce crisis-buffer and healing item.*

## The Whole Loop — and One Concrete Year

![Clan Chronicle numerical architecture diagram showing four nested clocks, compounding ladders, guardrails, and meta replay loop](/images/writing/clan-chronicle-numerical-design/numerical-clocks-loops.svg)

Here is a concrete moment that grounds the numbers below:

You are in **Book 1, Stage 1 (*Tang Chang'an*), Year 7**. Four family members crowd a two-bed courtyard on a lane, and cash has just hit 1,400 — barely enough for a West Market flatbread stall. Then the ward warns that the Year 10 **Five-Year Exam** will test your **top-three Charm** — right as your eldest enters the September prefectural exam prep window (tuition: 400). Do you fund their schooling and hold off on extra beds, or pull them out early to work and fund the stall?

## 1. Four Nested Clocks That Create Real Deadlines

Telling players to "build a prosperous family" rarely creates tension. Overlapping clocks that each ask for a decision before time runs out do.

### The September Schooling Clock (Ages 3–21): Early Cash vs. Ceiling

Early schooling lays the groundwork; the real fork comes between high school and university and sets a lifetime earning ceiling:

- **Drop out in high school (Tier 0):** free, +3 Strength, works at 16, capped at **Silver** careers.
- **Work after high school (Tier 1):** 400 in high-school tuition; choosing work at the college fork also grants a **200 one-time starter stipend**, working at 18. Gold-tier careers are reachable, though primary-stat gates sit 10 points higher.
- **Finish university (Tier 2):** 400 in tuition for high school and 400 for college, zero salary for four years, plus **170/month baseline living and tuition burn for that student** (before other household costs). Graduating at 22 awards +9 primary / +4 secondary stats, a permanent `×1.18` salary multiplier, and unlocks **Crown** careers.

September comes once a year; miss it, and that character stays on a different track for life.

### The Rotating Five-Year Exam (Announced 2 Years Early)

Every fifth year (`5, 10, 15...`, before the stage deadline), the town holds a **Five-Year Exam** announced **two years early**. It checks three household totals: the family sum of Attribute A, the top-three sum of Attribute B, and the combined sum of all three stats.

A and B rotate (Intellect/Strength → Strength/Charm → Charm/Intellect), so one hyper-specialized heir can't carry you. Seeing the two-year notice triggers immediate planning: *"Charm top-three is coming up; our second child graduates at 22 — time to find them a high-Charm spouse."*

Clearing all three thresholds pays `400 × exam index` in cash, +8 reputation pts, +1 Apple, and +6 mood. Falling short offers three costly exits: absorb a reputation hit, pay a fine (scaled against cash, cumulative building value, and recent net income so late-game tycoons can't shrug it off), or spend Apples to waive the fine and halve the reputation loss.

### Housing and Biological Clocks

Extra children are not free headcount. The starter cottage has 2 beds. If you exceed capacity, month 1 warns you; in months 1–3, overcrowded members lose 1 mood per month; month 4 escalates to losing 2 mood and 2 health per month plus a possible Housing Crisis (2-year cooldown); staying overcrowded 4+ months at year-end adds a household-wide penalty.

Meanwhile, members hitting age 72 or health < 30 trigger early warnings so you hand leadership over before a critical illness or death. Passing the role from an outgoing Gold/Crown leader (`Lv 3+`) grants the heir a three-year **mentoring boost** (+6 primary stat, +10% promotion XP).

### Stage Target Years and S/A/B Grades (25–75 Years)

Every stage ends on a hard clock. Book 1, Stage 1 gives **25 years** to reach 22,000 wealth, **50 reputation pts**, and Town Tier 1; Book 6, Stage 3 gives **75 years** for 160,000 wealth, **72 pts**, Town Tier 3, a Crown career, and Generation 3. Exceeding `1.45×` target wealth with strong reputation earns an **S**; other wins grade A or B; losses grade C or D by how many goals were missed.

### Closing the Year 7 Dilemma (Projected to the Year 10 Exam)

| Route | Cashflow (Years 7→10) | Bed Pressure | Year 10 Exam Readiness | Long-Term Ceiling |
| :--- | :--- | :--- | :--- | :--- |
| **A. Fund Prefectural → Imperial Academy** | 400 upfront, then zero salary + 170/mo burn; stall delayed | Stays overcrowded at 2 beds; housing crisis risk | Weak (no cash left for Charm marriage or items) | Highest (Crown tier + `×1.18` salary) |
| **B. Drop Out at 16 + Open Stall** | Saves tuition, early Silver wages, immediate stall income | Can afford extra beds by Year 8 | Medium (cash buffer, weaker eldest Charm) | Low (capped at Silver careers) |
| **C. Stall First, Expand Beds, Marry for Charm** | Stall cashflow covers Year 8 beds and one matchmaking pick | Relieved quickly; protects health & mood | Strongest (high-Charm spouse boosts top-3 sum) | Balanced (eldest stops mid-tier, second goes to Academy) |

There is no single right answer — in Tang Chang'an, Intellect multipliers eventually reward Route A, yet when cash buffers run thin, Route C is what keeps Year 10 from imploding.

## 2. Three Compounding Ladders — and Guardrails

### Human Capital (Potential → Schooling → Tier)

Newborns start at 24% of potential, closing 8% of the gap each year through age 26. Stack career multipliers (Bronze 0.68 → Silver 0.88 → Gold 1.12 → Crown 1.40), House Leader (`×1.10`), and University (`×1.18`), and quick math shows the gap: a 16-year-old dropout capped at Silver earns around 1,700–1,800/year, while a 22-year-old college graduate reaching Crown breaks 4,400–4,700/year — nearly triple.

### Asset Cashflow (Wages → Passive Income)

Six buildings have clear roles: cottage (beds only), bakery (early cash flow), workshop, academy, manor (2 beds plus income), and bank (late-game engine). Upgrade costs scale by a factor of `1.38–1.45^L`, while annual income compounds at `1.22^(L-1)` times Town Tier bonuses (hitting 4 and 10 total building levels unlocks Town Tier 2 and 3). Eventually passive net income swallows household bills.

### Genetic Potential (Dual-Parent DNA and Marriage)

A child's potential blends `0.42 × parent stat sum + 0.16 × max parent potential + [-3, +7] noise`. Plug in real numbers: two parents with stats around 45 and potential around 60 yield offspring in roughly the 44–54 range, whereas marrying a partner with potential 75 nudges the next generation up toward 55–65.

### Soft Equilibrium and Three Loss Redlines

Above **78 reputation pts**, reputation gently decays by 2 per year (by 1 with an ancestral hall); below **35 pts** with healthy, housed members, it gently rebounds by 2 per year. Only three hard loss states exist: bankruptcy below `-3500 × cost multiplier`, eviction at 0 pts, or three times the leader is imprisoned and not rescued.

## 3. Why Starting Over Feels Different

### Six Eras Shift What "Optimal" Means

Across 6 eras × 3 stages (18 stages), the same choice — *bakery first, or college first?* — genuinely plays out differently:

| Book | Core Era Modifier |
| :--- | :--- |
| **1 · Tang Chang'an** | Intellect salaries `×1.12`, proportional reputation losses `×1.10` |
| **2 · Victorian Steam** | Building income `×1.15`, exam thresholds `×1.08` |
| **3 · Republican Shanghai** | Charm salaries `×1.12`; even years `×1.08`, odd years `×0.94` |
| **4 · Windmill Town** | Positive event reputation gains `×1.15` |
| **5 · Silicon Valley** | Salaries `×1.18`, living & building cost multiplier `×1.15` |
| **6 · Interstellar Colony** | Crown salaries `×1.15`, harsher year-end overcrowding penalties |

In **Chang'an**, Intellect bonuses reward pushing heirs through college. In **Republican Shanghai**, alternating boom-bust years punish blowing all your cash on expansion, pushing you to hold buffers. In **Silicon Valley**, high salaries meet steep living burn, so funding four years of zero-salary college without an early bakery or workshop can quickly drain cash.

### Per-Book Talent Trees and Four Resonance Tiers

Every run pays achievement points into that book's 8-node tree (starting wealth, apples/healing, founder stats, salary, building income, tuition discount, reputation shield, exam reduction). Hitting **4 / 9 / 15 / 22 total ranks** unlocks Resonance breakpoints: Rank 4 adds +10% salary and +5 starting reputation pts; Rank 9 **cuts exam attribute thresholds by 12%**; Rank 15 adds another +15% salary, +6 founder stats, and +2 apples; Rank 22 **doubles exam cash and reputation rewards** — flipping a stressful hurdle into a payoff you actively chase.

### Challenge Modifiers Turn Losses Into Fuel

Cleared stages open modifiers like inflation (`×1.30` costs), debt start (2,000 initial debt), and strict reputation math. Standard runs pay `1×` achievement points, **challenge wins pay `2×`, and even failed challenge runs pay `1.25×`**. Crashing in Year 18 still funds the tuition discount that opens a new build order next run.

## Genre Coordinates and the Core Tension

Zooming out against neighboring games clarifies where these choices sit:

- ***Chinese Parents*:** ties exam pressure to a single child's school year; *Clan Chronicle* lifts it to **household totals plus a rotating five-year clock**.
- ***Volcano Princess*:** nails deadline-driven raising within one generation; *Clan Chronicle* layers **multi-gen genetics and matchmaking compounding** on top.
- ***Hades* meta-progression:** strong meta upgrades flip risk posture — Resonance breakpoints (Rank 9 `-12%` exam gate, Rank 22 `2×` rewards) turn a dreaded five-year hurdle into a payoff you chase.

In the casual family-sim tradition, the core fun comes from that addictive mobile loop of tapping through chaotic family drama, marriages, and gossip. *Clan Chronicle* keeps that loop, strips out forced ads and paywall cliffs, and rebuilds transparent odds on an original architecture.

Two real tuning fixes came straight out of watching the math break: first, **early flat exam fines** became pocket change for late-game tycoons, so fines were rescaled against `cash + cumulative building base cost + recent net income`; second, **runaway reputation** tended to stick at 100 or spiral irreversibly to zero, prompting the `> 78` decay / `< 35` soft rebound band.

The hardest unresolved tension is deciding **which numbers belong in the open (strategic choice) and which belong behind narrative surprise (drama and gossip).**

## The Honest Question: The Math Looks Decent, But Is It Fun?

Reading back through all of this, I have to laugh a little: the numerical system looks pretty respectable on paper — **even if I can barely follow my own formulas anymore. The only question that really matters is: is it actually fun?**

Right now, batch Monte Carlo simulations confirm the economy stays softlock-free and stage targets are reachable. Still, **clean math only guarantees fairness and coherence — never fun**, and showing too many crisp numbers risks turning a gossipy, chaotic family story into a spreadsheet.

I am still balancing era flavor through opening hooks and epilogues while keeping raw derived formulas tucked away. Whether live players actually feel the close calls, the laughs, and the "one more run" pull is still an open question, and real playtest feedback is the next job that matters most.
