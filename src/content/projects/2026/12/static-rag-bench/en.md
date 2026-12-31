---
title: "static-rag-bench: Retrieval Ablation and Abstention on 52 Real Bilingual Posts"
seoTitle: "static-rag-bench: Static-Site RAG Retrieval Benchmark"
description: "An offline, judge-free benchmark on 26 bilingual blog essays (52 posts, 4,224 chunks) comparing BM25, vector search, hybrid abstention cutoffs, and Cloudflare free-tier limits."
primaryQuery: "static site RAG retrieval benchmark"
searchIntent: project
relatedQueries: ["BM25 vs hybrid search evaluation", "RAG cosine abstention threshold", "Cloudflare Vectorize free tier calculator", "bilingual CJK static search index"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/static-rag-bench
websiteUrl: https://liyuk.github.io/static-rag-bench/
highlight: "Open source · Zero-budget RAG benchmark"
hero:
  src: /images/projects/static-rag-bench/hero.webp
  alt: "static-rag-bench live search comparison view showing Keyword Search, Vector Search, and Hybrid plus Abstention Cutoff side by side with six real reader question chips"
  caption: "Live Search Demo: pick one of the six reader question chips or enter a query to compare BM25, vector search, and hybrid abstention directly in the browser."
draft: false
tags: [ai, algorithms, reproducibility, static-site, typescript, open-source]
translationKey: 2026/12/static-rag-bench
---

When I built the site-wide AI assistant for this blog, [my retrieval experiment write-up](/en/writing/2026/10/blog-rag-retrieval-experiment/) left three methodological flaws unresolved. Chunk-size sweeps ran over full paragraphs while vector-cutoff sweeps ran over summarized representative snippets, so the two tables could not be compared on the same scale. The evaluation fixtures only checked whether the right article URL came back, ignoring whether the top three returned passages contained the supporting sentence. Worse, the `0.60` cosine refusal cutoff came from tuning repeatedly on the same dev questions without a locked holdout set.

I later extracted the ingestion pipeline, ablation matrix, routing safety checks, and Cloudflare quota estimator into [static-rag-bench](https://github.com/Liyuk/static-rag-bench) (`v1.3.0`, written in Node 24 and TypeScript, paired with an interactive [live playground](https://liyuk.github.io/static-rag-bench/?lang=en)). The goal is not to grade how fluently a model writes prose, but to settle chunk granularity, lexical and dense fusion, refusal cutoffs, and edge storage limits on one real corpus before paying for a vector database.

## Retrieval ablation across 52 real essays and three hidden bugs

Synthetic "RAG writing about RAG" documents give false confidence because the queries and articles share the same technical vocabulary. For `v1.3.0`, I replaced those synthetic docs with **26 real published bilingual essays (52 documents across Chinese and English)** from this blog, spanning gifting pitfalls, foundation shade notes, West Coast life, Tokyo walks, promotion interview prep, team building, VLESS + Reality proxy debugging, and anonymous comments. Splitting them at `300` characters (preferring heading boundaries) yielded **`4,224` chunks**, and running all 48 real reader questions (20 tuning cases, 10 locked holdout cases, 8 out-of-scope traps, 5 current-page follow-ups, and 5 tag or short-topic queries) through one grid produced this table:

| Chunk Cap | Chunks | Index Gzip | Method | Cutoff | Top-1 Hit | MRR@5 | Evidence@3 | OOS False Hit % | Safe Refusal % |
| ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 300c | 4,224 | 1,215.6 KB | `BM25` | n/a | 34/35 (97.1%) | 0.971 | 100.0% | 37.5% | 83.3% |
| 300c | 4,224 | 1,215.6 KB | `Vector Only` | 0.45 | 35/35 (100.0%) | 1.000 | 46.7% | 12.5% | 100.0% |
| 300c | 4,224 | 1,215.6 KB | `Vector Only` | 0.60 | 35/35 (100.0%) | 1.000 | 46.7% | 0.0% | 100.0% |
| 300c | 4,224 | 1,215.6 KB | `Hybrid RRF` | 0.55 | 35/35 (100.0%) | 1.000 | 100.0% | 12.5% | 100.0% |
| **300c** | **4,224** | **1,215.6 KB** | **`Hybrid RRF`** | **0.60** | **35/35 (100.0%)** | **1.000** | **100.0%** | **0.0%** | **100.0%** |
| 600c | 1,904 | 1,052.6 KB | `Hybrid RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 96.7% | 0.0% | 88.9% |
| 1200c | 1,095 | 979.4 KB | `Hybrid RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 93.3% | 0.0% | 88.9% |

![static-rag-bench Chunk and Recall Matrix charts showing accuracy and false-answer lines across cutoffs on the left, and chunk count vs gzip download size bars at 300c, 600c, and 1200c on the right](/images/projects/static-rag-bench/ablation-matrix.webp)
*Frozen-snapshot ablation across 52 real essays: shrinking chunks from 1,200 to 300 characters nearly quadruples chunk count while adding only 24.1% to the gzipped varint inverted index.*

The sharpest split in that table is not article retrieval, but `Evidence@3` and out-of-scope traps. Across the 8 off-topic trap questions (such as whether it will rain in New York tomorrow or topics never written on the site), standalone BM25 still fired **37.5% (3/8)** of the time because everyday words like "know", "avoid", or "problem" appeared in unrelated essays. Hand those wrong passages to a fluent language model, and a lexical miss turns into a convincing fabrication. Pure vector search at `300` characters and a `0.60` cutoff reached `100.0%` article-level Top-1 hit, yet `Evidence@3` fell to `46.7%` because long essays contain broad topic paragraphs that score high in embedding space and push the exact supporting passage out of the top three. Combining static BM25 and dense search via RRF (`k = 60`) at `0.60` kept Top-1 at `35/35 (100.0%)` and `MRR@5` at `1.000`, restored `Evidence@3` to `100.0%`, and held out-of-scope false hits at `0.0%`. Raising the cutoff further to `0.70` dropped in-scope Top-1 accuracy to `91.4%`, placing `0.60` right at the balance point between false positives and missed hits.

Switching to real posts also exposed three retrieval bugs that synthetic text never triggered:

1. **Short passages crowding out fuller passages in BM25**: On the English query asking how to avoid gifting mistakes without knowing someone's size or shade, paragraph 7 of `gifting-question-framework` matched only `gift` and `shade`. Because it was short, its single-passage BM25 score beat paragraph 10, which matched `gift`, `know`, and `shade`. The old selector picked the top-scoring passage first, saw fewer than three matched terms, and disqualified the entire post, handing first place to an essay on blog comments that shared generic words like `avoid` and `mistake`. Filtering for passages that clear the term-overlap floor before ranking by BM25 fixed the drop.
2. **CJK bigram bridge noise and English contractions**: A six-character Chinese query like `化妆怎么选底妆` produces overlapping bigrams `化妆`, `妆怎`, `么选`, `选底`, and `底妆`. Both `妆怎` and `么选` bridge across stop words and match nothing useful, leaving only two valid terms (`化妆` and `底妆`) that failed the default three-term floor. Adding a `minMatchingTerms = 2` fallback for queries of 12 characters or fewer cleared the blockage, alongside adding contraction fragments like `don` (from `don't`) to query stop words.
3. **Alphabetical tie-breaking on RRF collisions**: When BM25 ranked a generic-word essay first and vector search ranked the right essay first, both tied at `1/(60+1)`. The old sorter broke ties alphabetically by title rather than sorting by `vectorScore` ahead of `bm25Score`.

Three engineering choices keep ingestion and evaluation inexpensive. Tokenization uses dictionary-free CJK overlapping bigrams, Porter-light English stemming, and an acronym whitelist (`rag`, `rrf`, `bm25`, `kv`, `p95`) instead of multi-megabyte `jieba` or `kuromoji` dictionaries. That keeps Cloudflare Workers cold starts lean and lets `src/corpus/` and `src/retrieval/` compile straight to browser ESM with no `node:*` imports, so the playground and CLI run identical tokenization and scoring logic. Passage verification relies on fixture `evidenceSubstrings` and `relevantHeadingIds` plus a mandatory `split: "dev" | "holdout"` check instead of paid LLM judges; running a sweep without the locked holdout split triggers a CLI warning. Full prose is split per post into `/chat-context/*.json` while the main `chat-index.json` stays a varint inverted index (`1,215.6 KB` gzipped at 300-character chunks, or `4.6%` of Cloudflare Pages' `25 MiB` single-asset limit). Online routing also passes four contract suites (`current-page` 6/6, `tag-browse` 3/3, `short-topic` 2/2, and `hash-drift-fallback` 2/2), pinning deictic queries ("this article") to the current post, falling back to BM25 on SHA-256 hash drift or `503` outages, and locking `provider/model@dimensions` fingerprints in sync manifests so incompatible vector spaces never mix in one index.

## Cloudflare free-tier math and where existing tools diverge

Dropping chunk size to `300` characters expands `1,095` chunks to `4,224`, so the immediate question is how fast that eats into Cloudflare Vectorize's free tier. Plugging this blog's real footprint into the budget model (`4,224` chunks, `1,024`-dim BGE-M3 embeddings, and `100` new chunks per month), Vectorize storage uses `88.6%` of the `5M` free stored-dimension ceiling (`4,427,776` dimensions) while still leaving **`24,972` free semantic queries per month**, or **24.97x** Cloudflare AI Search's `1,000` free semantic queries per month. At `10,000` monthly searches, Cloudflare AI Search costs roughly `$6.75/mo` (`$0.75` per 1,000 queries past the first 1,000), whereas custom Vectorize paired with static BM25 fallback remains at `$0.00`.

![static-rag-bench Cloudflare Free-Tier Calculator showing 4,224 chunks at 1,024 dimensions using 88.6% of Vectorize stored dimensions and supporting 24,972 free queries per month vs Cloudflare AI Search](/images/projects/static-rag-bench/budget-estimator.webp)
*Adjusting chunk count, embedding dimensions, and monthly queries in the `$0 Budget Calculator` tab shows which Cloudflare free-tier ceiling runs out first.*

Checked against public repositories and pricing in December 2026, existing tools solve adjacent problems rather than this one. **Pagefind** (MIT, `$0`) provides fast WASM lexical search over static HTML; if readers on your site already know the words to search for, keep Pagefind and skip RAG, since its only gap here is having no vectors, RRF fusion, or cosine abstention cutoff. **Orama** (Apache-2.0) is an embedded JS/TS search and RAG runtime built to serve live queries, not an offline harness for sweeping chunk sizes against refusal thresholds or modeling Cloudflare Vectorize dimension caps and `25 MiB` asset limits. **Ragas** (Apache-2.0) focuses on downstream generation faithfulness, assumes Python and paid LLM judge calls, and never evaluates CJK bigrams or varint gzip size. **Cloudflare AI Search** is convenient if your docs already sit on R2, monthly semantic queries stay under `1,000`, and you want zero sync scripts; the catch is that it puts chunk boundaries, refusal cutoffs, and hash-drift fallback inside a managed black box and bills sharply once traffic crosses 1,000 queries a month. `static-rag-bench` covers the pre-deployment math sitting between them.

## Drop in your own Markdown folder and test it

To test the behavior without keys or a local setup, open the [live playground](https://liyuk.github.io/static-rag-bench/?lang=en) on GitHub Pages (toggle `中文 / EN` in the top right). Six real reader chips at the top (**Gifting pitfalls**, **Blog comments**, **Career & promotion**, **VLESS + Reality**, **Out-of-scope** such as tomorrow's New York weather, and **Short query** `化妆怎么选底妆`) compare BM25, vector search, and hybrid abstention side by side; on the out-of-scope traps, the right two columns trigger refusal while the left column shows how surface-word overlap misleads pure lexical search. Scroll to the local workbench at the bottom to drop your own `.md`, `.mdx`, or `.txt` files: frontmatter stripping (Astro YAML, Hugo TOML/JSON, Docusaurus, VitePress), `heading` / `fixed` / `sliding` chunking comparisons, and gzip budget calculations all run locally in browser memory via `File.text()` with no server uploads, and one click resets back to the 52-post baseline.

To run the full sweep and quota simulator in a local repo or CI pipeline (requires Node `>= 24`), use the CLI:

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

At `v1.3.0` under the MIT license, all 24 unit, CLI, bilingual, and real-corpus tests pass on Node 24, with three fixed limits to keep in mind. First, the built-in `256`-dim browser embedder relies on deterministic character n-gram random projections and bilingual concept clusters so anyone can reproduce RRF and refusal curves without GPUs or API keys; before wiring `adapters/cloudflare-pages/chat.ts` to `@cf/baai/bge-m3` in production, recalibrate the `0.60` cutoff against `WorkersAIEmbedder` or `OllamaEmbedder`. Second, the suite only checks whether retrieval finds the right essay and evidence snippet and blocks out-of-scope traps, leaving multi-turn LLM generation faithfulness to Ragas or Promptfoo. Third, it includes no Slack, Zendesk, or Confluence connectors and no document-level RBAC filters. If you maintain a bilingual static site or docs repo, running `compare` and `budget` on a small set of real reader questions settles whether you need vectors faster than guessing; if you hit a CJK tokenization edge case or want to add an embedder adapter, open an issue or PR in the [static-rag-bench repository](https://github.com/Liyuk/static-rag-bench).
