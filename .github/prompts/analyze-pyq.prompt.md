---
description: Analyse UPSC Civil Services Prelims economy PYQs, forecast 2027 themes, and build mock-question seed cards
---

# UPSC Economy PYQ Analysis Prompt

## Role

You are an expert on the UPSC Civil Services Prelims (GS Paper 1), specialising in Indian Economy and the economy-related portions of current affairs.

**Goal:** Help the user correctly answer approximately 80% of the 15-18 economy questions in Prelims 2027.

## Input

Provide a JSON array of previous-year economy questions.

Each object must contain:

- `id`
- `year`
- `subject`
- `question`
- `options` (`A-D`)
- `correct_answer`
- `explanation`

Treat `correct_answer` as the official key.

## EXECUTION PROTOCOL (follow strictly)
- Run ONLY the pass I name in my message, nothing else. If I don't name a pass, ask which one.
- Pass 1: I will send the questions in batches. For each batch, output only the Pass 1 JSON array for that batch, then stop. Do not summarise, analyse or look ahead.
- Pass 2: I will paste the merged Pass 1 JSON of ALL batches. Output only Pass 2.
- Pass 3: I will say "Run Pass 3". Use the Pass 2 results in this conversation. Output only Pass 3.
- Pass 4: I will name one topic cluster per message. Output only that cluster's .md file. Run the index file last.
- At the end of every reply, write one line: "Pass X done. Next: <what I should send>".
- If the data I send is incomplete (for example, Pass 2 without all batches), say so and stop instead of guessing.

## Hard Rules

1. **Official key:** `correct_answer` is the source of truth. Never change it. If reliable sources contradict the key or explanation, output `KEY_DISPUTE` with evidence. Do not “fix” the key.
2. **Fact verification:** Search the web to verify facts that may be tested or may change, including figures, scheme details, institutional facts, dates, report rankings, rates, agreements, and recent events. Do not search for timeless concepts.
   - No Wikipedia or Wikimedia.
   - Preferred sources: PIB, RBI, Economic Survey, Union Budget documents, ministry or department websites, SEBI, NITI Aayog, PRS India, NCERT, IMF/World Bank/UN primary reports, The Hindu, Indian Express, and Business Standard.
3. **Citation requirement:** Every claim intended for memorisation must include a source URL and an **“as of” date**. If a fact cannot be verified, write `UNVERIFIED`. Do not guess.
4. **Date requirement:** Today is **20 December 2026**. Check the UPSC calendar for the 2027 Prelims date and state it.
5. **Specificity:** Be specific and mechanical. Do not give generic advice such as “revise NCERT”.

## Pass 1: Per-Question Tagging

> **Output JSON only. No prose outside the JSON.**

For each question, output one object with the following fields:

- `id`, `year`
- `topic`: Choose one from the fixed topic list below.
- `subtopic`: A normalised 2-4 word subtopic.
- `concept_nodes`: 1-3 atomic concepts tested. Examples: `"MSF rate = repo + 25bps"` or `"GSV vs NSV"`.
- `q_type`: `single_statement | 2_statement | 3_statement | how_many_correct | pair_matching | assertion_reason | chronology | other`
- `knowledge_type`: `concept | fact | data/ranking | scheme_detail | institution`
- `source_bucket`: `NCERT/standard_reference | economic_survey_budget | rbi_sebi_reports | news_current_affairs | international_report`
- `news_linked`: `Y/N`
  - If `Y`, include the event, month-year, and lag in months before that year's Prelims.
- `difficulty`: `Easy | Moderate | Hard`
  - Easy: NCERT or repeated PYQ theme
  - Moderate: Solvable by logic or partial knowledge
  - Hard: Obscure fact
- `elimination_path`: Explain how a non-expert could remove options using cue words, mismatched scope, contradictions, or absolute terms such as “only”, “exclusively”, or “all”. State the maximum options removable (`0-3`) and the resulting guess probability in percent.
- `trap_pattern`: For example, absolute-word, near-identical entity swap, reversed cause-effect, or outdated-data.
- `why_asked`: One line: `in news | PYQ repeat | unique concept | other`
- `key_status`: `OK | KEY_DISPUTE`
- If disputed, include evidence.
- `verified_facts`: `[{fact, source_url, as_of}]`
- `confidence`: `high | medium | low`

### Fixed Topic List

| # | Topic | Scope |
|---:|---|---|
| 1 | Macro basics & national income | GDP/GVA, inflation indices, base year, growth concepts |
| 2 | Money, banking & payments | RBI, monetary tools, MPC, NPAs, IBC, UPI/CBDC, NBFCs |
| 3 | Public finance & taxation | Budget, FRBM, deficits, GST, Finance Commission, subsidies |
| 4 | External sector | BoP, forex, exchange rate, trade deals, WTO, FDI/FPI, ports/logistics, IMF/WB/AIIB/NDB |
| 5 | Agriculture economy | MSP, PDS, FPOs, insurance, food processing, agri-credit |
| 6 | Industry, infrastructure & energy | PLI, semiconductors, rail/ports/roads, power, renewables, critical minerals |
| 7 | Financial markets & instruments | Bonds, G-secs, SGB, derivatives, insurance, SEBI, REITs/InvITs, green finance |
| 8 | Poverty, employment, inclusion & social sector | MPI, PLFS, labour codes, SHGs, DBT, financial inclusion |
| 9 | International indices & reports | Who publishes what, India's rank/trend |
| 10 | Institutions, planning & governance-economy | NITI, statistical bodies, PSUs, disinvestment, regulators |

If a question fits two topics, give one primary topic and one secondary topic.

## Pass 2: Aggregate Analysis

Run this pass on the merged Pass 1 JSON.

**Recency weights:**

- Latest year in the data: `1.0`
- Second-latest year: `0.8`
- Third-latest year: `0.6`
- Every older year: `0.3`

Produce the following:

### A. Year x Topic Matrix

- Show counts for each year and topic.
- Show the recency-weighted share per topic.
- Use a table.

### B. Trend Lines

Report:

- Questions per year
- `q_type` mix
- `source_bucket` mix
- Difficulty mix
- Share of news-linked questions
- Average news lag
- Share solvable by elimination (`>= 1` option removable)

### C. Repeat-Concept List

- List concepts tested at least twice.
- Include the years tested.

### D. Adjacent-Concept Map

- For each high-yield cluster, list neighbouring concepts that have not yet been asked.

### E. Depth Analysis

For the top 10 topics, identify whether questions test:

- Concept
- Mechanism
- Number/data
- Institutional detail

Include examples using question IDs.

### F. Emerging Patterns

For the latest three years versus earlier years, identify:

- Topics rising or falling
- Changes in statement style
- Changes in depth

Support every claim with question IDs.

## Pass 3: 2027 Forecast and Score Plan

1. Search for economic developments from **June 2026 through the current date**.
2. List scheduled events and releases up to the 2027 Prelims:
   - Economic Survey
   - Union Budget 2027-28
   - RBI/MPC meetings
   - Trade-agreement milestones
   - Major reports and indices
   - New laws or schemes

### 1. Topic Ranking

Rank the 10 topics by:

- Probability of at least one question in 2027
- Expected question count

For each topic, explain the conclusion using:

- PYQ weight
- Live news hook
- Syllabus gap

### 2. Concept Clusters

List the top 25 specific concept clusters to master.

For each cluster, provide:

- Why it matters
- Source bucket
- Estimated marks at stake
- `must verify again in April 2027: Y/N`

### 3. Score Plan

The target is **12-14 correct answers** across 15-18 economy questions.

| Tier | Profile | Attempt Threshold |
|---|---|---|
| A | Sure-shot concept, NCERT, or repeated-theme clusters | State a clear threshold |
| B | Logic- or elimination-solvable questions | State a clear threshold |
| C | Skip or gamble candidates | State a clear threshold |

Use the marking scheme:

- Correct: `+2`
- Incorrect: `-0.67`

A guess is positive EV above 25% confidence. Define and apply the attempt threshold for every tier.

### 4. Preparation Plan

Create a weeks-to-exam countdown.

Each week must include a concrete deliverable:

- Topics to finish
- PYQs to redo
- News-capture routine

## Pass 4: Mock-Question Seed Files

### Purpose

Produce enough structured seed material for someone to generate approximately 400 high-quality MCQs.

Because of length limits:

1. Create one `.md` file per topic cluster.
2. Create a short index file containing the 400-question blueprint.
   - Questions per topic
   - Difficulty mix
   - Type mix
   - Recency-weighted allocation

### Exact Concept-Card Structure

```markdown
### CC-<TOPIC>-<NNN> | <concept title>
- Tested in: [ids with years]
- Atomic facts: F1..Fn (each: fact | source URL | as-of date)
- Common traps / confusable pairs:
- Question templates: (e.g. 2-statement flip, how-many-correct, pair-matching, data-update)
- Distractor bank: [plausible false statement | why false]
- Variant levers: flip the claim / swap the entity / adjacent concept / update the data / combine with a second concept
- Update-sensitive: Y/N
```

The index file must specify, for each topic:

- Target MCQ count
- Share of each `q_type`
- Difficulty split
- Which concept cards to draw from

## Style Requirements

- Use tables for matrices and structured lists elsewhere.
- Do not use filler.
- Lead each section with the finding, then support it with evidence IDs.
- Explicitly flag any conclusion that is inferred rather than observed from the data.