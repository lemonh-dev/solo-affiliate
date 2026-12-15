# HANDOFF-002: Sequential Development Plan — 8 Free Traffic-Magnet Tools
Project: SOLO-STACK-US-001 (Solopreneur Stack & Subscription Bloat Calculator)
Status: Completed (8/8 Tools Implemented & Verified)
Date: 2026-12-15

---

## 1. Nguyên tắc Kiến trúc Chung (Đã triển khai dùng chung)
Mọi công cụ con tuân thủ tuyệt đối kiến trúc lõi để duy trì chi phí $0/tháng:
- **Static Export:** Next.js App Router (`output: 'export'`) triển khai trên Cloudflare Pages. Không dùng backend, database, Auth hay API bên ngoài.
- **No-Signup Policy:** Cho phép người dùng tính toán miễn phí tức thì, không bắt buộc nhập email để xem kết quả (chỉ dùng Kit Email Gate khi người dùng tải Checklist PDF ở Tool #7 hoặc Audit PDF ở máy tính chính).
- **Shared Layout & Design System:** Dùng chung khung giao diện (`src/components/ToolPageShell.tsx` & `src/lib/tools-shared.ts` — Inter/system sans, monospace `tabular-nums` cho số liệu, WCAG 2.2 AA).
- **Validation:** Mọi tham số đầu vào và dữ liệu cấu hình (`src/data/pricing-data.json`) được kiểm tra bằng Zod ở build-time và runtime (`src/lib/schema.ts` & các schema riêng từng tool).
- **Compliance & Conversion Footer (Bắt buộc trên mọi tool):**
  1. Hiển thị **CPA / Educational Disclaimer** rõ ràng (nhấn mạnh đặc biệt trên các tool thuế).
  2. Hiển thị **FTC Disclosure** phía trên mọi nút CTA affiliate (`rel="nofollow sponsored noopener"` qua `https://go.solostack.io/<slug>?subid=<tool-slug>`).
  3. Gắn CTA điều hướng về máy tính **Subscription Bloat & Lean Stack** chính (truyền trạng thái qua URL query string khi có).
  4. Cập nhật route mới vào `public/llms.txt`, `src/app/sitemap.ts`, trang chủ `src/app/page.tsx`, và sinh JSON-LD `SoftwareApplication`.

---

## 2. Danh sách 8 Công cụ Đã Hoàn thành

### Tool #1: Minimum Hourly Rate & Time ROI Calculator (Nhóm 2 — Ưu tiên 1)
- **Route:** `/tools/hourly-rate-roi-calculator`
- **Mục tiêu:** Thu hút Consultant, Coach, Developer; chuyển đổi trực tiếp sang **Make** (`make`) và **Bonsai** (`bonsai`).
- **Inputs:** Thu nhập ròng mục tiêu/năm, số tuần nghỉ phép, số giờ làm việc/tuần, tỷ lệ % thời gian không tính phí (non-billable), số giờ tiết kiệm được nhờ tự động hóa/tuần.
- **Logic & Công thức (`src/lib/tools/hourly-rate-roi.ts`):**
  - Tính mức giá giờ tối thiểu cần thu (Minimum Hourly Rate).
  - Tính **Time ROI**: `Hours Saved/Week * 52 * Hourly Rate` (mặc định `$75/hr` nếu thu nhập mục tiêu là `$0`).

### Tool #2: Email List Cost & Tier Break-Even Calculator (Nhóm 1 — Ưu tiên 2)
- **Route:** `/tools/email-list-cost-calculator`
- **Mục tiêu:** Thu hút Creator, Blogger, Newsletter Writer; chuyển đổi trực tiếp sang **Kit** (`kit`) và **Systeme.io** (`systeme`).
- **Inputs:** Số lượng subscribers hiện tại & dự kiến (1,000 – 25,000+), nhu cầu tự động hóa (Chỉ gửi Broadcast vs. Cần Email Sequence/Automation).
- **Logic & Dữ liệu 2026 (`src/data/pricing-data.json` -> `emailPlatforms`, `src/lib/tools/email-list-cost.ts`):**
  - So sánh chi phí hàng tháng/năm theo mốc 1K, 10K, 25K giữa **Kit** (Free $0 tới 10K subs chỉ broadcast; Creator $39/$139/$199), **Beehiiv Lite** ($0/$59/$139), **MailerLite Comfort** ($19/$89/$159) và **Mailchimp Standard** ($45/$135/$290).
  - Chỉ ra ngưỡng hòa vốn (break-even) khi nâng cấp gói.

### Tool #3: Full-Time Salary to Freelance Rate Converter (Nhóm 3 — Ưu tiên 3)
- **Route:** `/tools/salary-to-freelance-rate`
- **Mục tiêu:** Đón lưu lượng người mới chuyển sang làm tự do 1099; điều hướng sang **Bonsai** (`bonsai`) và **Keeper** (`keeper`).
- **Inputs:** Mức lương W-2 toàn thời gian mong muốn, chi phí bảo hiểm y tế tự túc, số ngày nghỉ phép/ốm dự kiến, chi phí phần mềm/thiết bị hàng tháng, số giờ billable/tuần.
- **Logic (`src/lib/tools/salary-to-freelance.ts`):** Cộng bù nghĩa vụ thuế tự doanh 2026 (15.3% SE tax trên 92.35%, trần Social Security `$184,500`) và các phúc lợi tự chi trả để quy đổi ra mức giá theo giờ/theo ngày cần báo giá cho khách hàng 1099.

### Tool #4: Creator Net Margin & Platform Fee Calculator (Nhóm 1 — Ưu tiên 4)
- **Route:** `/tools/creator-net-margin-calculator`
- **Mục tiêu:** Giúp Creator thấy rõ phần doanh thu bị ăn mòn bởi phí sàn (Kajabi/Stripe/PayPal/Gumroad) và SaaS bloat; chuyển đổi sang **Systeme.io** (`systeme`) và **Kit** (`kit`).
- **Inputs:** Doanh thu gộp/tháng, số giao dịch/tháng, cổng thanh toán sử dụng, chi phí phần mềm hàng tháng.
- **Logic (`src/lib/tools/creator-net-margin.ts`):** Tách riêng **Phí xử lý thanh toán (Schedule C Line 10)** và **Chi phí phần mềm (Line 27b)** để tính lợi nhuận ròng thực nhận và tỷ lệ biên lợi nhuận (%).

### Tool #5: 2026 Mileage & Home Office Write-Off Estimator (Nhóm 4 — Ưu tiên 5)
- **Route:** `/tools/mileage-home-office-calculator`
- **Mục tiêu:** Mở rộng SEO sang nhóm dịch vụ thực địa & làm việc tại nhà (Bất động sản, Công chứng, Tài xế, Nhà thầu); chuyển đổi sang **Keeper** (`keeper`) và **Bonsai** (`bonsai`).
- **Logic & Hằng số 2026 (`src/lib/tools/mileage-home-office.ts`):**
  - **Mileage (Line 9):** `Miles H1 * $0.725 + Miles H2 * $0.76`.
  - **Home Office (Line 30):** Phương pháp đơn giản hóa `$5 / sq ft` (tối đa `300 sq ft` = `$1,500/năm`).

### Tool #6: 2026 Quarterly Estimated Tax & SE Tax Calculator (Nhóm 3 — Ưu tiên 6)
- **Route:** `/tools/quarterly-tax-calculator-2026`
- **Mục tiêu:** Đón đỉnh traffic tự nhiên vào 4 kỳ hạn nộp thuế tại Mỹ (Apr 15, Jun 15, Sep 15, 2026 và Jan 15, 2027); chuyển đổi sang **Keeper** (`keeper`) và **Bonsai** (`bonsai`).
- **Logic & Hằng số 2026 (`src/lib/tools/quarterly-tax-2026.ts`):**
  - **SE Tax:** `15.3%` (12.4% Social Security trần `$184,500` năm 2026 + 2.9% Medicare không trần) trên `92.35%` thu nhập ròng (kích hoạt từ `$400`).
  - Khấu trừ 50% thuế SE khi tính thu nhập chịu thuế liên bang.
  - Chia 4 kỳ hạn nộp thuế ước tính; nhắc ngưỡng nghĩa vụ nộp `$1,000` và ngưỡng phát hành 1099-NEC `$2,000` năm 2026.

### Tool #7: Profession-Specific Schedule C Deduction Checklist (Nhóm 4 — Ưu tiên 7)
- **Route:** `/tools/schedule-c-deduction-checklist`
- **Mục tiêu:** Phủ rộng từ khóa khấu trừ thuế theo từng nghề (40 ngách `/stack/[niche]`), điều hướng sang **Keeper** (`keeper`) và **Bonsai** (`bonsai`).
- **Logic (`src/lib/tools/schedule-c-checklist.ts`):** Tự động đánh dấu sẵn các dòng IRS Schedule C phù hợp nhất với nghề đã chọn (Line 8, Line 9, Line 10, Line 15, Line 17, Line 24b tính 50% chi phí ăn uống, Line 25, Line 27b, Line 30), tính tổng khấu trừ và xuất Checklist PDF qua Kit Email Gate.

### Tool #8: S-Corp vs. Sole Proprietor Tax Savings Estimator (Nhóm 2 — Ưu tiên 8)
- **Route:** `/tools/scorp-tax-savings-estimator`
- **Mục tiêu:** Thu hút nhóm Consultant & Developer thu nhập cao ($100K – $300K+/năm); điều hướng sang **Keeper** (`keeper`) và **Bonsai** (`bonsai`).
- **Logic (`src/lib/tools/scorp-tax-savings.ts`):** So sánh thuế SE 15.3% của Sole Proprietor (trên 92.35% lợi nhuận ròng) với S-Corp (thuế FICA 15.3% chỉ trên Reasonable Salary, trần SS `$184,500`), trừ chi phí hành chính/payroll S-Corp để ra khoản tiết kiệm ròng.

---

## 3. Kết quả Nghiệm thu (Verification Gate)
- `npx vitest run`: **9 test files passed (35 tests passed)**.
- `npx tsc --noEmit`: Passed (0 errors).
- `npm run build`: Next.js static export hoàn tất **58/58** trang tĩnh, bao gồm toàn bộ 8 file `out/tools/<slug>/index.html`.
