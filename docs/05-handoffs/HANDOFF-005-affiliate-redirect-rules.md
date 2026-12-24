# HANDOFF-005: Affiliate Link Update & Cloudflare Redirect Rules Compliance (`WBS 1.6`)

**Project:** `SOLO-STACK-US-001` — **SoloStackLM** (`https://solostacklm.com`)
**Task Reference:** `WBS 1.6` (Cloudflare Redirect Rules & Affiliate Tracking)
**Status:** Completed & Verified (2026-12-17 via `cf` CLI)
**Last Updated:** 2026-12-17
**Governance Principle:** *"Launch First -> Attach Approved Affiliate Links Later"* (`$0/mo` Cloudflare Redirect Rules, zero code rebuild required when updating destination URLs)

---

## 1. Current Affiliate Redirect Matrix (`go.solostacklm.com`)

Trên website `solostacklm.com`, toàn bộ nút chuyển đổi CTA đều đi qua tên miền phụ **`https://go.solostacklm.com/<slug>`** (không hardcode URL gốc trong mã nguồn — cấu hình tại `src/data/pricing-data.json`). Mọi cập nhật URL đích được thực hiện trực tiếp tại **Cloudflare Dashboard → `solostacklm.com` → Rules → Redirect Rules** với mã **`302 Temporary Redirect`** và giữ nguyên truyền tham số tracking (`?tk={niche}_{placement}` cho `systeme` theo chuẩn Systeme.io affiliate tag; `?subid={niche}_{placement}` cho các đối tác còn lại).

| Slug | Public Link on Website | Rule Name (Cloudflare) | Destination URL (To Set Now) | Status | Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`systeme`** | `https://go.solostacklm.com/systeme` | `Go - Systeme` | `https://systeme.io/?sa=sa0288994811fd92026b8ea3a96e07466ee112f51c` | **Approved** | **UPDATE NOW** (replace fallback URL) |
| **`make`** | `https://go.solostacklm.com/make` | `Go - Make` | `https://www.make.com/en/register?pc=solostacklm` | **Approved** | **UPDATE NOW** (replace fallback URL) |
| **`keeper`** | `https://go.solostacklm.com/keeper` | `Go - Keeper` | `https://www.keepertax.com/` *(fallback)* | **Pending Review** *(Tune: Account Not Active)* | **CREATE / KEEP FALLBACK** until manual activation completes |
| **`kit`** | `https://go.solostacklm.com/kit` | `Go - Kit` | `https://kit.com/` *(fallback)* | **Pending Review** *(Rejected once; appeal email ready)* | **CREATE / KEEP FALLBACK** (zero paid ads for Kit) |
| **`bonsai`** | `https://go.solostacklm.com/bonsai` | `Go - Bonsai` | `https://www.hellobonsai.com/` *(fallback)* | **Not Started** | **KEEP FALLBACK** until application is submitted & approved |

---

## 2. Cloudflare Ops Checklist (No Code Redeploy Needed)

1. **DNS Verification (`go.solostacklm.com`):**
   - Record Type: `CNAME` → target `*.pages.dev` (Proxy status: **Proxied / Orange cloud ON** — mandatory so Cloudflare Edge Redirect Rules execute without `Connection timed out`).
2. **Update Live Affiliate Rules (`Go - Systeme` & `Go - Make`):**
   - **Match:** `Hostname` `equals` `go.solostacklm.com` **AND** `URI Path` `equals` `/systeme` (or `/make`).
   - **Important Cloudflare Limitation:** Static Redirect Rules with **`Preserve query string = ON`** cannot merge a hardcoded query string (`?sa=...`, `?pc=...`) in the destination URL with an incoming `?subid=...` query string.
   - **Then:** Select **Dynamic** → Status Code **`302`** → **`Preserve query string` = OFF**, and use:
     - **`Go - Systeme`:**
       ```text
       concat("https://systeme.io/?sa=sa0288994811fd92026b8ea3a96e07466ee112f51c&", http.request.uri.query)
       ```
     - **`Go - Make`:**
       ```text
       concat("https://www.make.com/en/register?pc=solostacklm&", http.request.uri.query)
       ```
3. **Configure Fallback Rules (`Go - Keeper`, `Go - Kit`, `Go - Bonsai`):**
   - **Match:** `Hostname` `equals` `go.solostacklm.com` **AND** `URI Path` `equals` `/<slug>`.
   - **Then:** **Static** → Status Code **`302`** → Fallback Destination URL from Section 1 → **`Preserve query string` = ON**.
4. **Smoke Test Verification:**
   ```bash
   curl -I "https://go.solostacklm.com/systeme?subid=test_check"
   curl -I "https://go.solostacklm.com/make?subid=test_check"
   curl -I "https://go.solostacklm.com/keeper?subid=test_check"
   curl -I "https://go.solostacklm.com/kit?subid=test_check"
   curl -I "https://go.solostacklm.com/bonsai?subid=test_check"
   ```

---

## 3. Verified Live Smoke Test Results (2026-12-17)

Zone: `solostacklm.com` (`42e486cbe147986d24700490b3f82e4f`), Ruleset: `216558d885044b6c94858d71c0311611` (`http_request_dynamic_redirect`), DNS: `go.solostacklm.com` `CNAME` → `solostacklm.com` (`proxied: true`).

| Slug | Rule ID | Mode | Verified HTTP Status | Verified `Location` (`?subid=test_check`) |
| :--- | :--- | :--- | :--- | :--- |
| `systeme` | `378d0645477d4378a464b502bc26ff3f` | Dynamic (`preserve_query_string: false`) | `302 Found` | `https://systeme.io/?sa=sa0288994811fd92026b8ea3a96e07466ee112f51c&tk=test_check` *(khi truyền `?tk=test_check`)* |
| `make` | `b0380189e7794186be63dffe5305b8aa` | Dynamic (`preserve_query_string: false`) | `302 Found` | `https://www.make.com/en/register?pc=solostacklm&subid=test_check` |
| `keeper` | `449389a5c958409ea5852bd47ef87f53` | Static (`preserve_query_string: true`) | `302 Found` | `https://www.keepertax.com/?subid=test_check` |
| `kit` | `cbffece6111b4cf0bd2112e3a19f41f6` | Static (`preserve_query_string: true`) | `302 Found` | `https://kit.com/?subid=test_check` |
| `bonsai` | `1bf765b755b544dcaaffe25a36678ac5` | Static (`preserve_query_string: true`) | `302 Found` | `https://www.hellobonsai.com/?subid=test_check` |
