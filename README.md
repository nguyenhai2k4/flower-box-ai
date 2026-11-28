# Flower Box AI — Intelligent Floral Consulting & Bespoke Design Platform

**Live Demo:** https://flower-box.nguyenhai1032004.workers.dev  
**Health & Model Diagnostics:** https://flower-box.nguyenhai1032004.workers.dev/api/health

**Flower Box AI** is an AI-native floral e-commerce and consulting platform built for **Flower Box** (Ho Chi Minh City). Rather than forcing shoppers to manually filter hundreds of arrangements, it embeds **AI Florist**—a stateful, bilingual (Vietnamese/English) conversational agent—directly into the shopping experience to consult on occasions, enforce domain safety constraints, recommend real inventory, and co-design bespoke bouquets with real-time image generation.

---

## Why AI Consulting for Floral Retail?

Buying flowers is inherently consultative and constraint-heavy:
- **Context & Etiquette**: A bouquet for a spouse's birthday, a child's party, a corporate grand opening, or a condolence service carries distinct cultural and emotional rules.
- **Hidden Constraints**: Buyers frequently express needs in natural language—budget caps, favorite or disliked blooms, pollen allergies (e.g., avoiding lilies around children), and color moods.
- **Inventory Gaps**: Even a 679-product catalog cannot cover every custom combination (e.g., rare blooms, specific wrapping colors, or custom vessel styles).

**Flower Box AI** bridges human boutique consulting and e-commerce through a **catalog-first, bespoke-fallback agentic workflow** running at the edge on Cloudflare Workers.

---

## AI Consulting Architecture

```mermaid
flowchart LR
    UI["React SPA<br/>AI Florist Studio &amp; Floating 24/7 Chat"]
    WS["WebSocket / HTTP<br/>Cloudflare Agents SDK (useAgentChat)"]
    DO["FloristAgent Durable Object<br/>Session State &amp; SQLite Memory"]
    LLM["Workers AI Chat LLM<br/>Gemma 4 26B (+ Qwen / Llama Fallbacks)"]
    T1["search_catalog<br/>3-Tier Filtered Search (679 SKUs)"]
    T2["generate_bouquet_image<br/>Workers AI FLUX + Iterative Edits"]
    T3["search_floral_knowledge<br/>77 Articles &amp; Store Policies"]
    R2["Cloudflare R2<br/>Catalog Media &amp; Generated Concepts"]
    HANDOFF["Conversion &amp; Handoff<br/>Cart Checkout / Pre-filled Zalo OA Brief"]

    UI <--> WS <--> DO
    DO <--> LLM
    LLM --> T1
    LLM --> T2
    LLM --> T3
    T2 --> R2
    DO --> HANDOFF
```

---

## Core AI Consulting Capabilities

### 1. Zero-Hallucination, Catalog-First Consulting (`search_catalog`)
Before sketching anything new, AI Florist always searches the live **679-product catalog** (`worker/data/catalog_compact.json`) using a deterministic 3-tier constraint engine (`worker/catalogSearch.ts`):
- **Exact SKU Recognition**: Instantly retrieves specific products when customers reference a code (e.g., `FBVA-102`, `FBTB-012`).
- **Tier 1 — Non-Negotiable Safety Guardrails** (never relaxed):
  - **Tone Polarity Isolation**: Strictly separates `sympathy` arrangements from `celebration`, `romantic`, and `elegant` recommendations.
  - **Allergy & Pollen Safety**: Filters to `pollen_safe` arrangements and excludes triggering flowers (such as lilies) when shoppers mention allergies or gifts for children.
  - **Explicit Exclusions**: Honors disliked flowers and colors, plus stock status.
- **Budget Floor Guardrail**: Recognizes budgets below the store's floor price (`700.000 ₫`) and responds transparently without wasting image generation compute.
- **Tier 2A — Required Flower Integrity**: Never silently substitutes an explicitly requested flower; if a rare or unavailable bloom is requested (e.g., `blue_tulip`, `black_rose`), it signals the agent to generate a bespoke design instead.
- **Tier 2B — Progressive Relaxation & Weighted Scoring**: Gently relaxes price (±15%) and arrangement form when exact matches are sparse, then ranks results by **68% structured attribute match** (flowers, colors, occasion, form) + **32% diacritic-normalized lexical match**, classifying confidence as `strong`, `partial`, or `none`.

### 2. On-Demand Bespoke Concept Generation & Multi-Turn Editing (`generate_bouquet_image`)
When no existing product matches a customer's vision—or when a shopper explicitly asks for a custom creation—AI Florist invokes **Workers AI FLUX** within the same reasoning turn (`worker/floristAgent.ts`):
- **Editorial Studio Prompting**: Translates structured floral parameters (`form_type`, `flowers`, `color_palette`, `wrapping_or_vessel`) into European-Korean boutique studio photography prompts.
- **Iterative Co-Design**: Persists previous prompts in Durable Object SQLite (`bespoke_images`), enabling multi-turn visual refinement (e.g., *"change wrapping to moss green"*, *"add white baby's breath"*, *"switch to a round hat box"*).
- **Edge Storage & Abuse Controls**: Persists generated images to **Cloudflare R2** (`/generated/*`) with Durable Object SQLite fallback, enforces a per-session rate limit (**8 concepts per 15 minutes**), and pairs every visual with a structured floral recipe, realistic VND estimate, and florist confirmation disclaimer.

### 3. Grounded Floral Advisory & Store Knowledge (`search_floral_knowledge`)
Backed by **77 curated Flower Box editorial articles** and structured store metadata (`worker/data/knowledge_compact.json`), AI Florist answers questions on flower symbolism, care tips, showroom locations, delivery windows, photo-approval workflows, handwritten cards, and VAT invoicing.

### 4. Offline Vision-Enriched Catalog Pipeline (`scripts/enrich_catalog.mjs`)
High-precision consulting starts with clean product metadata. An offline, checkpointed multimodal pipeline enriches raw product photography prior to deployment:
- **Vision Tagging (`gemini-4-hydrogen`)**: Inspects each product photo to extract standardized taxonomy tags (`shared/floralTaxonomy.ts`—flower species, color palettes, occasions, styles, form type, tone polarity, pollen safety), rich visual descriptions, and unique Vietnamese boutique titles.
- **Multimodal Embeddings (`gemini-embedding-2`)**: Generates 768-dimensional image + text embeddings into `server/data/catalog_index.json`.
- **Edge Bundle Compilation (`scripts/prepare_worker_data.mjs`)**: Compiles compact, zero-filesystem JSON datasets (`worker/data/`) optimized for Cloudflare Workers cold starts.

### 5. Stateful Omnichannel UX & Human Florist Handoff
- **Unified Consulting Session**: Built on `FloristChatContext` (`useAgent` + `useAgentChat`), keeping conversation history (up to 60 persisted messages per session) and live visual previews synchronized between the inline **AI Florist Studio** (`#ai-studio`) and the **Floating 24/7 Chat Widget**.
- **Seamless Conversion**: Shoppers can add matched catalog items directly to their cart from chat cards, inspect bespoke sketches in full screen, or trigger a **pre-filled Zalo OA handoff** containing the bespoke concept title, flower recipe, palette, estimated price, and generated concept image URL for final artisan confirmation.

---

## AI Model Stack & Resilience

Configured in `wrangler.jsonc` and `worker/floristAgent.ts` with automatic fallback chains:

| Capability | Primary Model | Fallback Model(s) | Runtime |
|---|---|---|---|
| **Conversational Consulting & Tool Calling** | `@cf/google/gemma-4-26b-a4b-it` | `@cf/qwen/qwen3.8-27b`, `@cf/meta/llama-4-scout-17b-16e-instruct` | Cloudflare Workers AI |
| **Bespoke Bouquet Visualization** | `@cf/black-forest-labs/flux-2-klein-4b` | `@cf/black-forest-labs/flux-1-schnell` | Cloudflare Workers AI |
| **Offline Vision Tagging** | `gemini-4-hydrogen` | — | Google GenAI SDK (`scripts/`) |
| **Offline Multimodal Embeddings** | `gemini-embedding-2` (768-dim) | — | Google GenAI SDK (`scripts/`) |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS, React Router 7, Lucide Icons
- **AI & Agent Layer**: Cloudflare Agents SDK (`agents`, `@cloudflare/ai-chat`), Vercel AI SDK (`ai`), Zod
- **Edge Infrastructure**: Cloudflare Workers, Durable Objects (SQLite-backed state), Workers AI, Cloudflare R2 (`flower-box-media`), Workers Static Assets

---

## Repository Structure

```text
flower-box/
├── worker/                             # Cloudflare Worker & Edge AI Agent
│   ├── index.ts                        # Request router (/agents/*, /api/health, R2 media, SPA assets)
│   ├── floristAgent.ts                 # Stateful AIChatAgent (tools, FLUX generation, SQLite rate limits)
│   ├── catalogSearch.ts                # 3-tier safety filtering + attribute/lexical ranking
│   ├── knowledgeSearch.ts              # Floral knowledge & store policy search
│   └── data/                           # Compact zero-FS edge bundles (catalog & knowledge)
├── shared/                             # Shared TypeScript contracts & standardized floral taxonomy
│   ├── chatTypes.ts                    # Tool I/O schemas & typed FloristUIMessage
│   └── floralTaxonomy.ts               # Canonical flower, color, occasion, and form vocabularies
├── src/                                # React storefront & consulting UI
│   ├── context/FloristChatContext.tsx  # Shared WebSocket agent session & preview sync
│   ├── components/chat/                # FloatingFloristChat & rich interactive ChatMessageList
│   ├── components/home/                # AiFloristStudio, HeroCoverflow, ContractFormSection, etc.
│   ├── pages/                          # HomePage, ProductsPage (679 SKUs), BlogsPage (77 articles)
│   └── data/                           # Frontend product & blog JSON bundles
├── server/                             # Local Node/Gemini reference implementation & full embedding index
├── scripts/                            # Offline Vision enrichment, Worker data bundling, & R2 upload tools
└── wrangler.jsonc                      # Cloudflare Workers, Durable Objects, Workers AI, and R2 bindings
```

> **Note on Media Assets**: Raw CMS backups and full-resolution media files (~750 MB) are excluded from Git via `.gitignore` and served from Cloudflare R2 in production (with optional local fallback from `backup/` during Vite development).

---

## Getting Started

### Prerequisites
- Node.js 20+
- A Cloudflare account with **Workers AI**, **Durable Objects**, and **R2** enabled (for live AI inference & deployment)
- Optional: `GOOGLE_GENERATIVE_AI_API_KEY` in `.env` if running offline catalog Vision enrichment (`scripts/enrich_catalog.mjs`)

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional for local dev)
cp .env.example .env

# 3. Start Vite + Cloudflare Workers dev server
npm run dev
```

Verify the live agent runtime and model configuration at `GET /api/health`.

### Data Pipeline & Deployment Scripts
```bash
# Rebuild compact Worker JSON bundles from catalog_index.json & blogs.json
npm run worker:data

# Type-check client + worker and build production bundle
npm run build

# Upload local media assets from backup/ to Cloudflare R2
npm run r2:upload

# Deploy to Cloudflare Workers
npm run deploy
```

### Offline Vision Enrichment (Optional)
```bash
# Enrich product photos with Gemini Vision tags & multimodal embeddings
npm run catalog:enrich
```
