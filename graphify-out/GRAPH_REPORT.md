# Graph Report - pus-convo  (2026-05-30)

## Corpus Check
- 20 files · ~6,413 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 142 nodes · 237 edges · 20 communities (19 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `83a441a3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 8|Community 8]]

## God Nodes (most connected - your core abstractions)
1. `a` - 18 edges
2. `v` - 15 edges
3. `z()` - 14 edges
4. `f()` - 8 edges
5. `T()` - 8 edges
6. `r` - 7 edges
7. `U()` - 7 edges
8. `y` - 6 edges
9. `processFileForOcr()` - 6 edges
10. `m()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `handleFileSelect()` --calls--> `processFileForOcr()`  [INFERRED]
  app/page.tsx → lib/ocrProcessor.ts
- `handleFileSelect()` --calls--> `parseInvoiceText()`  [INFERRED]
  app/page.tsx → lib/invoiceParser.ts
- `handleExport()` --calls--> `exportInvoiceData()`  [INFERRED]
  app/page.tsx → lib/exportHelper.ts

## Communities (20 total, 1 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.1
Nodes (14): b(), d(), deleteCacheAndMetadata(), e(), et, f(), G, i (+6 more)

### Community 1 - "Community 1"
Cohesion: 0.22
Nodes (7): handleCameraScan(), m(), st(), T(), U(), v, y

### Community 2 - "Community 2"
Cohesion: 0.15
Nodes (3): a, c(), h()

### Community 3 - "Community 3"
Cohesion: 0.19
Nodes (10): flattenInvoiceData(), handleExport(), handleFileSelect(), handleKeyDown(), exportInvoiceData(), parseInvoiceText(), convertImageToCanvas(), convertPdfToCanvases() (+2 more)

### Community 5 - "Community 5"
Cohesion: 0.21
Nodes (3): j(), q(), r

### Community 8 - "Community 8"
Cohesion: 0.83
Nodes (3): a(), o(), r()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `a` connect `Community 2` to `Community 0`, `Community 5`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Why does `z()` connect `Community 4` to `Community 0`, `Community 1`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Why does `v` connect `Community 1` to `Community 0`, `Community 4`, `Community 5`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._