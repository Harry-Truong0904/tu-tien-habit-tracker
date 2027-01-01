# Tu Tiên Beta — Goal Tracker

Tóm tắt kế hoạch gộp tính năng và đồ họa. Cập nhật lần cuối: 31/12/2026.

## Repo hiện tại đã kiểm tra

- Repo có remote `origin` và source React 18, TypeScript, Vite, Vitest; task CI đang làm trên nhánh `feat/ci-pages`.
- Source nằm ở `src/domain`, `src/components`, `src/storage`, `src/styles`.
- File tham chiếu hành vi: `docs/reference/tu-tien-beta.html`.
- `package-lock.json` và `.github/workflows/pages.yml` đã được tạo, commit và push trên nhánh `feat/ci-pages`.
- Không cần chờ `tu-tien-beta-repo.zip` để tiếp tục với repo local này. Kế hoạch cũ mô tả một cấu trúc repo khác.
- Không đổi repo sang public hoặc deploy dữ liệu khi chưa có chủ repo xác nhận.

## Tiến độ Task 1

- Đã sửa range không tồn tại `@types/react-dom@^18.3.12` thành bản 18.x có trên npm (`^18.3.7`), tạo lockfile và chạy `npm ci`.
- Workflow chạy test/build trên Node 22; deploy Pages chỉ được bật khi push lên `main` và repo variable `PAGES_ENABLED=true`.
- `vite.config.ts` dùng base `/tu-tien-habit-tracker/` trong GitHub Actions, giữ `/` local; manifest PWA khai báo tiếng Việt.
- Cục bộ: 15 test đạt; build local và build với base Pages đạt. `npm audit --omit=dev` báo 0 lỗ hổng production; toàn bộ cây dependency có 9 advisory (6 moderate, 3 critical), chưa xử lý.
- **C0 đạt (01/01/2027):** người dùng xác nhận không có dữ liệu hiện tại cần giữ; không cần backup/migration cho task tiếp theo.
- **C1 đạt phần CI:** GitHub Actions run [53006831711](https://github.com/Harry-Truong0904/tu-tien-habit-tracker/actions/runs/53006831711) đã xanh trên Node 22. Phần Pages vẫn chờ chủ repo cấu hình Pages/`PAGES_ENABLED=true` và xác nhận visibility; chưa có deploy công khai.

## Quyết định nền và lưu trữ

- Dùng source React hiện tại làm nền; không chép code minify từ file HTML.
- Giữ database `tt-cultivation-db`, stores `habits`, `checkIns`, `meta`, và key `playerState`.
- Các hằng số legacy `tu-tien-beta`/`save` chưa phải migration; phải xác minh dữ liệu legacy và có test trước khi dựa vào chúng.
- Backup hiện tại là `BackupData` version 1 gồm `playerState`, `habits`, `checkIns`. Trường mới phải có mặc định tương thích khi import backup cũ.
- Không giả định người dùng chưa có dữ liệu. Sao lưu bản hiện tại trước khi đổi schema hoặc triển khai.
- Giữ ba nhánh Thể, Pháp, Thần và nguyên tắc không tụt cảnh giới.

## Phạm vi gộp

- **Giữ lõi:** check-in công pháp, tiến cảnh giới, Tam Tu/Đốn Ngộ, phong cách mực và sao lưu.
- **Đưa vào beta:** hoàn tác an toàn, ngừng theo dõi từ ngày mai, lịch sử tuần/tháng, phiên tập trung, Lời Nguyện Tuần.
- **Để sau:** nhiệm vụ tuần, linh thú, pháp bảo trang bị.
- **Không đưa sang beta:** cảnh 3D/WebGL, tông môn, đấu trận, chuyển thế, Đan Độc.
- Task 0 phải liệt kê toàn bộ màn hình/thao tác trong file tham chiếu và đánh dấu **giữ / viết lại / để sau / loại bỏ** để chủ dự án duyệt. Không mặc định chỉ Tam Tu, chuỗi và hiệu ứng mực là các khác biệt.
- Ghi nguồn/license cho asset hình ảnh; kiểm tra dung lượng, responsive, offline và reduced motion. Không chép bundle hoặc tài sản chưa rõ quyền.

## Thứ tự thực hiện

- [ ] **Task 1 — CI và deploy** (`.github/workflows/`, GitHub Actions, lựa chọn GitHub Pages)
- [ ] **Task 0 — Đối chiếu source với bản tham chiếu** (`feat/sync-live`)
- [ ] **Task 2 — Hoàn tác check-in** (`feat/undo-checkin`)
- [ ] **Task 3 — Ngừng theo dõi từ ngày mai** (`feat/stop-tomorrow`)
- [ ] **Task 4 — Lịch sử theo ngày và nhịp tuần** (`feat/history`)
- [ ] **Task 5 — Phiên tập trung** (`feat/focus-timer`)
- [ ] **Task 6 — Lời Nguyện Tuần** (`feat/weekly-vow`)

## Chốt kiểm tra Go/No-Go

Không sang bước tiếp theo nếu chốt hiện tại chưa đạt. Ghi rõ người duyệt, ngày và bằng chứng; lỗi thì sửa trong nhánh hiện tại rồi kiểm tra lại.

- [x] **C0 — Nền an toàn:** repo/nhánh, DB, backup và file mẫu đã xác nhận; người dùng xác nhận không có dữ liệu cần giữ.
- [ ] **C1 — CI sẵn sàng:** lockfile có trong repo; clean install/test/build đạt; CI chặn deploy khi test fail; visibility được duyệt.
- [x] **C2 — Chốt phạm vi (01/01/2027):** người dùng duyệt inventory và danh sách giữ/để sau/loại dưới đây.
- [ ] **C3 — Đồng bộ mẫu:** các mục đã duyệt chạy đúng; so sánh bản build ở 390×844; test/build xanh.
- [ ] **C4 — Tính đúng dữ liệu:** hoàn tác khớp, không nhân thưởng/tụt cảnh giới/lưu dở dang.
- [ ] **C5 — Ngày và lịch sử:** ranh giới ngày đúng; dữ liệu cũ và backup v1 vẫn đọc/khôi phục được.
- [ ] **C6 — Timer và lời nguyện:** phục hồi timer đúng sau reload; lời nguyện gắn đúng tuần/năm; backup giữ dữ liệu.
- [ ] **C7 — Beta:** CI xanh; offline, reduced motion, cuộn, âm thanh và iPhone thật đạt; dùng thử một tuần không mất dữ liệu.

### Phạm vi C2 đã duyệt

- **Giữ/viết lại:** check-in và quản lý công pháp; tiến độ/chuỗi và Tam Tu; thống kê tuần/lịch sử; sao lưu/khôi phục; hiệu ứng mực và phong cách thủy mặc 2D.
- **Cân nhắc lấy từ Ngộ Đạo:** bộ đếm tiến độ nhiệm vụ và timer tập trung/nghỉ ngắn; chỉ đưa vào nếu hỗ trợ trực tiếp thói quen.
- **Để sau:** Bí Cảnh, Chế Tác/công trình, cửa hàng/vật phẩm, Tâm Ma, luyện đan, pháp bảo, tông môn/nhiệm vụ truyện, tower và khu vực phụ khác.
- **Loại khỏi beta:** combat/cảnh WebGL-Three.js, đấu trận, chuyển thế, Đan Độc; không chép nguyên bundle.
- Chỉ dùng ảnh/font khi xác minh được nguồn và license.

## Quy tắc bắt buộc

- Dùng cấu trúc hiện tại: logic ở `src/domain`, giao diện ở `src/components`, lưu trữ ở `src/storage`; không tự tạo `src/core`, `src/ui` hoặc `saveCodec.ts`.
- Viết test trước, xác nhận test mới thất bại, rồi mới triển khai.
- Không đổi database/store/key nếu chưa có migration và kế hoạch khôi phục.
- Chữ trong app bằng tiếng Việt; tôn trọng `prefers-reduced-motion`; vùng tương tác tối thiểu 44 px.
- Không thêm thư viện nếu chưa hỏi.
- Chạy `npm test` và `npm run build` sau mỗi task. Chỉ dùng `npm ci` sau khi tạo và kiểm tra `package-lock.json`.
- Làm trên nhánh riêng, commit nhỏ (`feat:`, `fix:`, `test:`), mở PR.

## Cổng ra beta

- CI xanh; lỗi test/type-check/build chặn deploy.
- Xuất backup, xóa dữ liệu thử, nhập lại và đối chiếu; backup version 1 cũ vẫn đọc được.
- Trên Chromium khổ 390×844 và iPhone thật: cài Home Screen, offline, âm thanh, cuộn, reduced motion.
- Cập nhật bản đang dùng không mất dữ liệu; dùng liên tục một tuần không có lỗi làm mất dữ liệu.
- Xác nhận quyền truy cập và visibility trước deploy Pages; không công khai repo khi chưa được đồng ý.
