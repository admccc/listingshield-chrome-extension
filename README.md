# ListingShield Chrome Extension (Manifest V3)

Audit Amazon Seller Central, TikTok Shop, and EU product listings directly inside Chrome — catch EPA pesticide triggers, FDA medical claims, Amazon 2026 title/byte violations, metric-imperial unit errors, and EU GPSR (2023/988) gaps before publishing.

- **Web Workspace (Free single-SKU + 500-SKU Bulk CSV Auto-Fix):** https://shield.berylkit.com/app
- **Free EU GPSR (2023/988) & DE LUCID Checker:** https://shield.berylkit.com/eu-gpsr-checker
- **Free Amazon 2026 Title & 250-Byte Keyword Checker:** https://shield.berylkit.com/amazon-title-checker
- **Free EPA Pesticide & FDA Claims Checker:** https://shield.berylkit.com/epa-fda-listing-checker
- **Pre-Packaged ZIP Download:** https://shield.berylkit.com/downloads/listingshield-chrome-extension.zip

---

## Why Deterministic Rules Instead of Generic LLM Prompts?

1. **Exact regulatory citations** — Every warning links back to US EPA FIFRA, FDA 21 CFR, FTC guidelines, Amazon 2026 Title Policy, EU GPSR (2023/988), DE VerpackG LUCID, or FR AGEC.
2. **Zero-false-positive context exclusions** — Standard FDA disclaimers (`"not intended to diagnose, treat, cure, or prevent any disease"`) pass cleanly.
3. **Real UTF-8 byte & unit math** — Counts exact multi-byte backend search terms (250-byte limit) and fixes mismatched conversions automatically (e.g., `2 kg (2 lb)` -> `2 kg (4.41 lb)`).
4. **1-Click Safe Rewrite** — Calls `POST https://shield.berylkit.com/api/auto-fix` right from the popup to strip forbidden claims/symbols and trim titles cleanly.

## 3-Step Chrome Install (Load Unpacked)

1. Clone this repository or download the pre-packaged ZIP from [shield.berylkit.com/docs](https://shield.berylkit.com/docs).
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top right), click **Load unpacked**, and select this folder containing `manifest.json`.
4. Pin **ListingShield** to your toolbar, open any Amazon Seller Central or TikTok Shop listing page, and click the icon to audit & rewrite in one click.

## Minimal Permissions & Privacy

- Uses only `activeTab`, `scripting`, and `storage` — never injects background scripts into unrelated sites.
- Evaluates titles/bullets statelessly in memory at `https://shield.berylkit.com/api/audit`; copy is never persisted or used to train AI models.
- Optional `X-API-Key` support for Pro / Agency users (`chrome.storage.local`).

## Related Free Tools

- **GeoShop (Shopify & DTC AI Search / GEO Auditor):** https://geo.berylkit.com
- **CommerceSuite Directory:** https://berylkit.com

## License

MIT — see [LICENSE](./LICENSE).
