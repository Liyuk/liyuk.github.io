---
title: "static-rag-bench: Benchmarking Keyword, Vector, and Hybrid Abstention on a Real Bilingual Blog"
seoTitle: "static-rag-bench: Static-Site RAG Retrieval Benchmark"
description: "An offline, zero-LLM-judge benchmark on 26 bilingual blog essays (52 posts, 4,224 chunks) comparing BM25, vector search, hybrid abstention cutoffs, and Cloudflare free-tier limits."
primaryQuery: "static site RAG retrieval benchmark"
searchIntent: project
relatedQueries: ["BM25 vs hybrid search evaluation", "RAG cosine abstention threshold", "Cloudflare Vectorize free tier calculator", "bilingual CJK static search index"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/static-rag-bench
hero:
  src: /images/projects/static-rag-bench/hero.webp
  alt: "static-rag-bench live search comparison view showing Keyword Search, Vector Search, and Hybrid plus Abstention Cutoff side by side with six real reader question chips"
  caption: "Live Search Demo: pick one of the six reader question chips or enter a query to compare BM25, vector search, and hybrid abstention directly in the browser."
draft: true
tags: [ai, algorithms, reproducibility, static-site, typescript, open-source]
translationKey: 2026/12/static-rag-bench
---

[GitHub Repository](https://github.com/Liyuk/static-rag-bench) · [Live Playground (EN)](https://liyuk.github.io/static-rag-bench/?lang=en) · [在线演练场（中文）](https://liyuk.github.io/static-rag-bench/?lang=zh)

When I added a site-wide AI assistant to this blog, [the retrieval experiment write-up](/en/writing/2026/10/blog-rag-retrieval-experiment/) left a few loose ends behind. Chunk-size sweeps ran over full paragraphs while vector-threshold sweeps ran over compressed passages, so the two tables could not be compared directly. The test fixtures checked whether the right article URL came back, not whether the top three snippets actually contained the supporting sentence. Worse, the `0.60` cosine refusal cutoff came from tuning on the dev set without a locked holdout split.

Existing tools left an awkward gap right down the middle. Ragas and DeepEval assume Python and paid LLM-as-a-judge calls, ignore CJK bigram tokenization, and never measure the gzipped size of a static inverted index. Pagefind and MiniSearch handle lexical search cleanly, yet have no vectors, Reciprocal Rank Fusion (RRF), or abstention thresholds. So I pulled the ingestion pipeline, ablation matrix, routing safety checks, and Cloudflare free-tier calculator into a zero-runtime-dependency Node 24 and TypeScript toolkit called [static-rag-bench](https://github.com/Liyuk/static-rag-bench).

## Why synthetic test blogs hide real retrieval failures

For `v1.3.0`, I replaced the synthetic demo corpus with **26 real published bilingual essays (52 documents across Chinese and English)** from this blog, covering gifting pitfalls, foundation shade notes, West Coast life, Tokyo walks, promotion interview prep, team building, VLESS + Reality proxy debugging, and anonymous comment systems. Running 48 real reader questions against those posts exposed failure modes that synthetic "RAG about RAG" articles never triggered.

The clearest failure was naive BM25 hallucinating hits on out-of-scope questions. Across 8 off-topic trap queries (such as whether it will rain in New York tomorrow or topics never covered on the site), BM25 still returned plausible-looking false matches **37.5% (3/8)** of the time because everyday words like "know," "avoid," or "problem" appeared in unrelated posts. Put a fluent language model behind those retrieved chunks, and a lexical miss turns into a confident hallucination.

Real posts also surfaced three concrete bugs that synthetic data masked:

1. **Short passages knocking out fuller passages in BM25**: On the English query asking how to avoid gifting mistakes without knowing someone's size or shade, paragraph 7 of `gifting-question-framework` matched only `gift` and `shade`. Because it was brief, its BM25 score beat paragraph 10, which matched `gift`, `know`, and `shade`. The old selector picked paragraph 7 first, saw fewer than three matched terms, and dropped the article altogether, handing first place to a blog-comment post sharing generic words like `avoid` and `mistake`. Keeping passages that meet the minimum term-overlap floor before ranking by BM25 fixed the drop.
2. **CJK bigram bridge noise and English contractions**: A six-character Chinese query like `化妆怎么选底妆` produces overlapping bigrams `化妆`, `妆怎`, `么选`, `选底`, and `底妆`. Both `妆怎` and `么选` bridge across stop words and match nothing useful, leaving only two valid terms (`化妆` and `底妆`), which tripped the default three-term cutoff. Adding a `minMatchingTerms = 2` rule for queries of 12 characters or fewer cleared the blockage, alongside adding contraction fragments like `don` (from `don't`) to query stop terms.
3. **Alphabetical tie-breaking on RRF collisions**: When BM25 ranked a generic-word post first and vector search ranked the true match first, both tied at `1/(60+1)`. The old sorter broke ties alphabetically by title rather than sorting by `vectorScore` ahead of `bm25Score`.

## Architecture and three decisions that could have gone the other way

`static-rag-bench` keeps ingestion, lexical and dense retrieval, judge-free evaluation, and Cloudflare quota simulation anchored to one frozen corpus snapshot:

```mermaid
flowchart TB
    Corpus["Real Bilingual Corpus / BYO Markdown"] --> Ingest["Chunker (Heading / Fixed / Sliding) + SHA-256 Hash"]
    Ingest --> StaticIdx["Varint Inverted Index + Per-Page Context"]
    Ingest --> VectorSync["Vector Sync Plan (Model Fingerprint Guard)"]
    StaticIdx --> Matrix["Grid Matrix Sweep (Chunk x Strategy x Cutoff)"]
    VectorSync --> Matrix
    Matrix --> Budget["Cloudflare 25 MiB Asset & Vectorize Simulator"]
    StaticIdx --> Router["Edge Router (Pinning / Tag / RRF / 503 Fallback)"]
    VectorSync --> Router
```

Splitting the 52 real essays into **`4,224` chunks** at `300` characters (preferring heading boundaries) and running all 48 real reader questions (20 tuning cases, 10 holdout cases, 8 out-of-scope traps, 5 current-page follow-ups, and 5 tag or short-topic queries) through one matrix produced a counterintuitive split:

| Chunk Cap | Chunks | Index Gzip | Method | Cutoff | Top-1 Hit | MRR@5 | Right Paragraph@3 | Off-Topic Leak % | Safe Refusal % |
| ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 300c | 4,224 | 1,215.6 KB | `BM25` | -- | 34/35 (97.1%) | 0.971 | 100.0% | 37.5% | 83.3% |
| 300c | 4,224 | 1,215.6 KB | `Vector Only` | 0.45 | 35/35 (100.0%) | 1.000 | 46.7% | 12.5% | 100.0% |
| 300c | 4,224 | 1,215.6 KB | `Vector Only` | 0.60 | 35/35 (100.0%) | 1.000 | 46.7% | 0.0% | 100.0% |
| 300c | 4,224 | 1,215.6 KB | `Hybrid RRF` | 0.55 | 35/35 (100.0%) | 1.000 | 100.0% | 12.5% | 100.0% |
| **300c** | **4,224** | **1,215.6 KB** | **`Hybrid RRF`** | **0.60** | **35/35 (100.0%)** | **1.000** | **100.0%** | **0.0%** | **100.0%** |
| 600c | 1,904 | 1,052.6 KB | `Hybrid RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 96.7% | 0.0% | 88.9% |
| 1200c | 1,095 | 979.4 KB | `Hybrid RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 93.3% | 0.0% | 88.9% |

![static-rag-bench Chunk and Recall Matrix charts showing accuracy and false-answer lines across cutoffs on the left, and chunk count vs gzip download size bars at 300c, 600c, and 1200c on the right](/images/projects/static-rag-bench/ablation-matrix.webp)
*Frozen-snapshot ablation on 52 real essays: shrinking chunks from 1,200 to 300 characters nearly quadruples chunk count while adding only 24.1% to the gzipped inverted index.*

Notice that at `300` characters and a `0.60` cutoff, vector search alone reaches `100.0%` Top-1 article accuracy yet drops to `46.7%` on `Right Paragraph@3`. Long essays contain plenty of broad paragraphs that sit close to the topic in embedding space, pushing the specific paragraph with the concrete answer out of the top three. Combining dense retrieval with static BM25 via RRF (`k = 60`) brings `Right Paragraph@3` back to `100.0%` while keeping off-topic leaks at `0.0%`. Raising the cutoff further to `0.70` pulls in-scope Top-1 accuracy down to `91.4%`, putting `0.60` right near the practical balance point.

Three design choices deliberately run against the standard defaults because of static-site and zero-budget constraints:

**First, dictionary-free CJK bigrams and Porter-light stemming instead of `jieba` or `kuromoji`.** The tokenizer splits consecutive CJK characters into overlapping bigrams, applies NFKC normalization and light English suffix stripping, and protects short technical acronyms (`rag`, `rrf`, `bm25`, `kv`, `p95`). Avoiding multi-megabyte dictionaries keeps Cloudflare Workers cold starts lean and lets `src/corpus/` and `src/retrieval/` compile with zero `node:*` imports directly to browser ESM, so the playground and CLI execute identical tokenization and scoring code.

**Second, deterministic `evidenceSubstrings` and `relevantHeadingIds` instead of LLM-as-a-judge.** Tuning chunk rules should not require an API bill on every sweep. Marking expected substrings and heading IDs in test fixtures yields reproducible `Passage Evidence Hit@3` scores with zero API cost, paired with a mandatory `dev` vs `holdout` split check that warns whenever sweeps omit locked holdout cases.

**Third, splitting full text into `/chat-context/*.json` and keeping `chat-index.json` varint-compressed against Cloudflare's `25 MiB` file cap.** Packing full prose or raw dense vectors into one JSON file pushes larger sites into Cloudflare Pages' `25 MiB` single-asset limit. With split context files and varint+delta postings, 52 bilingual essays at 300-character chunks compress to `1,215.6 KB` (`4.6%` of `25 MiB`). Moving from `1,095` to `4,224` chunks (`3.86x`) adds just `24.1%` in gzip size. Online routing enforces four verified contract suites (`current-page` 6/6, `tag-browse` 3/3, `short-topic` 2/2, and `hash-drift-fallback` 2/2), pinning deictic queries to the active article, falling back to BM25 on SHA-256 hash drift or `503` outages, and locking `provider/model@dimensions` fingerprints in sync manifests.

## Live playground, local Markdown dropzone, and Cloudflare \$0 math

To make testing possible without provisioning keys or servers, the GitHub Pages playground exposes three workflows directly in the browser:

1. **Six everyday and technical reader chips**: Click **Gifting pitfalls**, **Blog comments**, **Career & promotion**, **VLESS + Reality**, **Out-of-scope** (such as asking if it will rain in New York tomorrow), or **Short query** (`化妆怎么选底妆`) to compare BM25, vector search, and hybrid abstention side by side. On out-of-scope traps, the right two columns raise the refusal shield while the left column honestly shows how lexical matching gets baited by shared surface words.
2. **100% browser-local BYO Markdown dropzone**: Drag local `.md`, `.mdx`, or `.txt` files into the workbench at the bottom of the page. Everything parses in browser memory (supporting Astro YAML, Hugo TOML/JSON, Docusaurus, and VitePress frontmatter) with zero uploads, lets you switch between `heading`, `fixed`, and `sliding` splits at `300`, `600`, or `1200` characters, and reports raw size, gzip transfer size, and share of Cloudflare Pages' `25 MiB` cap. One click restores the 52-post blog baseline.
3. **Cloudflare \$0 free-tier calculator**: At `4,224` real chunks (`1,024`-dim BGE-M3 plus `100` new chunks per month), Vectorize storage uses `88.6%` of the `5M` free stored-dimension ceiling (`4,427,776` dimensions) while still leaving **`24,972` free semantic queries per month**, or **24.97x** Cloudflare AI Search's `1,000`/month free cap. At `10,000` monthly searches, custom Vectorize with static fallback stays at `$0.00`, compared with roughly `$6.75/month` on AI Search.

![static-rag-bench Cloudflare Free-Tier Calculator showing 4,224 chunks at 1,024 dimensions using 88.6% of Vectorize stored dimensions and supporting 24,972 free queries per month vs Cloudflare AI Search](/images/projects/static-rag-bench/budget-estimator.webp)
*Adjusting chunk count, embedding dimensions, and monthly queries in the `$0 Budget Calculator` tab shows which Cloudflare free-tier ceiling runs out first.*

## Choosing against Pagefind, Orama, Ragas, and Cloudflare AI Search

Checked against public repositories and pricing in December 2026, each established alternative targets a different layer:

| Tool | Positioning & Cost | Concrete Constraint for This Problem |
| --- | --- | --- |
| **Pagefind** | Static HTML WASM full-text search (MIT / `$0`) | Lexical matching only; has no vectors, RRF fusion, or abstention cutoff to measure situation-based cross-post queries |
| **Orama** | Embedded JS/TS search and RAG runtime (Apache-2.0) | Built as a runtime engine rather than an offline ablation harness; does not model Cloudflare Vectorize dimension caps or gzip chunk trade-offs |
| **Ragas** | Python LLM-judge RAG evaluation library (Apache-2.0) | Tied to Python and paid judge LLM calls; ignores CJK bigrams, varint gzip budgets, and edge hosting quotas |
| **Cloudflare AI Search** | Managed edge RAG (`1,000` free semantic queries/mo, then `$0.75`/1k) | Removes sync glue on R2, but caps free semantic usage at 1,000 queries/month and hides chunking, cutoff, and hash-fallback controls |

If your static site only needs fast jump-to-heading keyword lookup, keep **Pagefind** and skip RAG. If your docs sit on R2 under `1,000` semantic queries a month and you want zero sync code, **Cloudflare AI Search** is simpler. `static-rag-bench` targets the middle ground: verifying on your own corpus and reader questions whether hybrid retrieval beats BM25 enough to justify vectors, where the refusal cutoff belongs, and how long Cloudflare's free tier holds.

## Current status and boundaries

At `v1.3.0`, all 24 unit, CLI, bilingual, and real-corpus tests pass on Node 24 with zero runtime dependencies. Its deliberate boundaries are straightforward:

- **No multi-step generation or faithfulness grading**: It verifies deterministically whether retrieved chunks contain supporting evidence and whether off-topic queries are blocked. Evaluating LLM prose faithfulness or multi-turn tool agents belongs in Ragas or Promptfoo.
- **The built-in 256-dim browser embedder is for offline reproducibility only**: The live demo and CI ship a deterministic embedder built on character n-gram random projections and bilingual concept clusters so anyone can reproduce RRF and abstention without GPUs or keys. Before deploying `adapters/cloudflare-pages/chat.ts` against `@cf/baai/bge-m3`, recalibrate the `0.60` threshold against `WorkersAIEmbedder` or `OllamaEmbedder`.
- **No enterprise connectors or RBAC**: There are no Slack, Zendesk, or Confluence integrations and no document-level permission filters.

## How to use it

**Try it in the browser in 30 seconds:** Open the [Live Playground](https://liyuk.github.io/static-rag-bench/?lang=en) (toggle `中文 / EN` at the top) and click the six reader question chips to compare BM25, vector search, and hybrid abstention side by side. To test your own notes, scroll to the local dropzone at the bottom and drop `.md`, `.mdx`, or `.txt` files directly into browser memory with no server upload.

**Run the CLI on your own corpus (Node >= 24):**

```bash
git clone https://github.com/Liyuk/static-rag-bench.git
cd static-rag-bench
npm ci
npm run check

# 1. Ingest Markdown/MDX files and inspect gzip size + SHA-256 sync manifest
node ./bin/static-rag-bench.mjs ingest --corpus ./src/content --out ./dist/rag --chunk-size 300 --overlap 60

# 2. Evaluate hybrid retrieval and 0.60 abstention on locked holdout cases
node ./bin/static-rag-bench.mjs eval --split holdout --strategy hybrid-rrf --threshold 0.60 --chunk-size 300

# 3. Sweep chunk sizes x retrieval strategies x abstention cutoffs
node ./bin/static-rag-bench.mjs compare --chunk-sizes 300,600,1200 --thresholds 0.45,0.55,0.60,0.65,0.70

# 4. Simulate Cloudflare Vectorize free-tier headroom vs Cloudflare AI Search
node ./bin/static-rag-bench.mjs budget --passages 4224 --dims 1024 --monthly-new 100 --monthly-queries 10000
```

Running `compare` and `budget` on a small batch of real reader questions settles the "do we even need vectors?" argument faster than guessing. If you hit a CJK tokenization edge case or want to wire in another embedding adapter, open an issue or pull request in the [GitHub repository](https://github.com/Liyuk/static-rag-bench).
