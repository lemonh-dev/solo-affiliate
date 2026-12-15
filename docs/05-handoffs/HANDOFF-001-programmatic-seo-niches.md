# HANDOFF-001: Programmatic SEO Niche Pages Expansion (`/stack/[niche]`)
**Project:** SOLO-STACK-US-001 — Solopreneur Stack & Subscription Bloat Calculator (US Market)  
**Date:** 2026-12-15  
**Status:** Completed & Verified

---

## 1. Mục tiêu & Bối cảnh
Triển khai 40 trang Programmatic SEO tĩnh tại route `/stack/[niche]` nhằm đạt mục tiêu lưu lượng tự nhiên 1,500–3,000 lượt truy cập/tháng trong Q1 và 18,000–25,000 lượt/tháng vào Q4, đồng thời thúc đẩy tỷ lệ chuyển đổi email >= 8% trên Kit và 5–8 lượt giới thiệu trả phí mới/tháng trong Q1.

## 2. Ràng buộc Kiến trúc & Bảo mật (Bắt buộc tuân thủ)
- **Framework & Hosting:** Next.js App Router với cấu hình static export (`output: 'export'`) triển khai trên Cloudflare Pages ($0/tháng). Không thêm backend database, Auth/OAuth, Plaid API, Stripe hay i18n.
- **Single Source of Truth:** Toàn bộ dữ liệu công cụ, bảng giá và cấu hình mặc định của từng ngách phải đọc độc quyền từ `src/data/pricing-data.json`.
- **Schema Validation:** Cập nhật schema Zod để kiểm tra tính hợp lệ của `pricing-data.json` (kể cả mảng/object cấu hình ngách mới) và URL query parameters (`?t=...&c=...&r=...&h=...&tx=...`) ở cả build-time và runtime.
- **PDF & Performance:** Giữ nguyên cơ chế dynamic client-side `import('jspdf')` khi người dùng bấm xuất báo cáo PDF A4 để không ảnh hưởng LCP ban đầu.
- **Security:** Chỉ dùng public `NEXT_PUBLIC_KIT_FORM_ID` và hidden honeypot field; tuyệt đối không lộ API key ở client bundle.

## 3. Yêu cầu Chức năng cho mỗi trang `/stack/[niche]`
Mỗi trang ngách tĩnh kế thừa đầy đủ luồng tính toán cốt lõi và đáp ứng các yêu cầu sau:
1. **Pre-filled Calculator State:** Tự động nạp sẵn danh sách công cụ "Bloated" mặc định, bộ "Lean Stack" đề xuất, mức giờ làm việc mặc định ($75/hr cho công thức `Hours Saved/Week * 52 * Hourly Rate`) và mức thuế Schedule C mặc định (24%, cho phép chuyển giữa 22% | 24% | 32%) phù hợp với ngách đó.
2. **Shareable URL State:** Đồng bộ trạng thái tính toán lên URL (`?t=...&c=...&r=...&h=...&tx=...`) kèm nút sao chép 1 chạm.
3. **JSON-LD Schemas & LLM Indexing:** Sinh JSON-LD structured data hợp lệ (`SoftwareApplication` + `FAQPage`) cho từng trang ngách và cập nhật đầy đủ danh sách 40 URL `/stack/[niche]` vào `public/llms.txt`.
4. **Compliance & Affiliate Links:**
   - Hiển thị bắt buộc tuyên bố miễn trừ trách nhiệm CPA (CPA disclaimer) tại phần ước tính thuế Schedule C.
   - Hiển thị thông báo FTC Disclosure rõ ràng phía trên các nút CTA.
   - Toàn bộ liên kết affiliate trỏ qua Dub.co subdomain `go.[domain].com` với 5 slug (`bonsai`, `kit`, `systeme`, `make`, `keeper`), bật Passthrough Query Params và gắn `rel="nofollow sponsored noopener"`.
5. **Kit Lead Capture:** Kết nối Kit form (`NEXT_PUBLIC_KIT_FORM_ID`) với các custom fields `stack_annual_savings`, `recommended_tools`, `share_stack_url` để mở khóa báo cáo PDF A4 và kho mẫu Notion/Make.

## 4. Danh sách 40 Ngách & Lộ trình Triển khai

### Phase 1 (Q1 Priority — Nhóm 1 & Nhóm 2 có tỷ lệ chi tiêu SaaS cao)
**Nhóm 1: Sáng tạo nội dung & Truyền thông (12 trang)**
- `content-creator`, `youtuber`, `short-form-video-creator`, `faceless-video-creator`, `podcaster`, `newsletter-writer`, `blogger`, `indie-author`, `photographer`, `videographer`, `musician`, `course-creator`

**Nhóm 2: Tư vấn, Huấn luyện & Công nghệ (10 trang)**
- `consultant`, `business-coach`, `life-coach`, `freelance-developer`, `web-developer`, `indie-hacker`, `digital-marketer`, `seo-consultant`, `social-media-manager`, `automation-consultant`

### Phase 2 (Q2–Q4 Expansion — Mở rộng độ phủ Schedule C Line 27b)
**Nhóm 3: Dịch vụ Sáng tạo & Viết lách (8 trang)**
- `freelance-designer`, `freelance-writer`, `copywriter`, `virtual-assistant`, `bookkeeper`, `event-planner`, `tutor`, `general-1099-freelancer`

**Nhóm 4: Thương mại, Bất động sản & Dịch vụ chuyên biệt (10 trang)**
- `ecommerce-seller`, `etsy-seller`, `real-estate-agent`, `therapist`, `private-practice-clinician`, `notary`, `loan-signing-agent`, `trades-contractor`, `rideshare-driver`, `delivery-driver`

## 5. Tham chiếu Dữ liệu Giá 2026 & Chính sách Affiliate (`src/data/pricing-data.json`)
- **Bonsai (`bonsai`):** Basic $15/mo, Essentials $25/mo, Premium $39/mo (hoặc $9/$19/$29/mo trả năm).
- **Kit (`kit`):** Free $0 (tới 10K subs), Creator $39/mo ($33/mo trả năm ở 1K subs), Pro $79/mo.
- **Systeme.io (`systeme`):** Free $0 (2K contacts), Startup $17/mo, Webinar $47/mo, Unlimited $97/mo.
- **Make (`make`):** Free $0 (1K credits), Core $16/mo ($12/mo trả năm, 10K credits), Pro $21/mo.
- **Keeper (`keeper`):** Bookkeeping $20/mo, Standard $199/yr (~$16.58/mo), Premium $399/yr.
- **Các công cụ Bloated tham chiếu (2026):** Kajabi Basic $179/mo / Growth $249/mo; HoneyBook Essentials $59/mo.

## 6. Tiêu chuẩn Nghiệm thu & Kết quả Kiểm chứng
1. `npx vitest run`: **5/5 tests passed** (`TC-001`–`TC-006`, bao gồm Zod validate `pricing-data.json` và `generateStaticParams` sinh đủ 40 route `/stack/[niche]`).
2. `npx tsc --noEmit`: Pass với **0 lỗi**.
3. `npm run build`: Xuất tĩnh sạch thư mục `out/` (50/50 static pages, đủ 40 thư mục `/stack/[niche]`).
4. `public/llms.txt`: Đã liệt kê đầy đủ 40 trang ngách cùng domain placeholder `solostack.io` sẵn sàng thay thế theo `docs/04-qa-ops/RELEASE_CHECKLIST.md`.
