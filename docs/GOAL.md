# Tu Tiên Beta: Goal Tracker

Cập nhật: 01/01/2027. Repo: `Harry-Truong0904/tu-tien-habit-tracker`.

## Hiện trạng
- `main` có source React khác cấu trúc và giao diện với Beta (3). CI: 15 test và build đạt.
- PR #1 đã merge. `feat/ci-pages` còn 2 commit chưa vào `main`.
- Repo đang public (ngày 01/01/2027). Pages chỉ deploy khi `PAGES_ENABLED=true`.

## Bản đích và đóng băng đồ họa (ưu tiên cao nhất)
- **Bản đích là Beta (3):** `docs/reference/tu-tien-beta.html`, giống từng byte `Tu Tiên Beta (3).html` ở thư mục gốc.
- Không sửa trực tiếp file đã minify. Không thay bằng giao diện khác.
- Chưa có source đầy đủ của Beta (3). Thứ tự lấy source: (a) source đã tạo ra các phần mới, nếu chủ dự án tìm được; (b) nếu không, source trong `tu-tien-beta-repo.zip` (`src/core`, `src/storage`, `src/ui`) rồi dựng lại phần còn thiếu.
- Giữ nguyên tranh, nhân vật, màu, font, bố cục, tab, hiệu ứng, âm thanh. Không xóa tab hay màn nào. Không nén lại ảnh.
- Giữ nguyên tính năng Beta đã có (Tam Tu, Đốn Ngộ, Tam Hoa, Tâm Ma, Đan Lô, Bí Cảnh, Độ Kiếp, lịch 12 tuần, sao lưu). Không viết bản trùng.
- Tính năng mới dùng lại card, nút, font và màu sẵn có.
- Mỗi PR đính kèm ảnh trước và sau ở 390x844 (5 tab, ngày và đêm, nhập ma). Khác ngoài tính năng mới thì không merge.

## Quy tắc bắt buộc
- Dùng cấu trúc của source được chọn làm nền. Với ZIP: logic `src/core`, lưu trữ `src/storage`, giao diện `src/ui`.
- Viết test trước, thấy fail, rồi mới code.
- Giữ định dạng dữ liệu của Beta (3): database `tu-tien-beta`, store `save`, key `main`; backup Ngọc Giản Base64 + CRC32. Trường mới phải có mặc định và được validate.
- Ba nhánh Thể, Pháp, Thần; 5 đại cảnh giới x 9 tầng; không tụt cảnh giới.
- "Hôm nay" tính theo giờ máy (`toLocaleDateString('sv')`).
- Chữ tiếng Việt; tôn trọng `prefers-reduced-motion`; nút tối thiểu 44 px.
- Không thêm thư viện khi chưa hỏi.
- Mỗi task một nhánh, commit nhỏ, một PR. `npm test && npm run build` phải đạt.
- Chỗ chưa rõ luật thì dừng và hỏi.

## Dữ liệu
Chủ dự án đang chuyển sang dùng thẳng Beta (3). Coi như đã có dữ liệu thật: xuất Ngọc Giản trước mỗi lần cập nhật; bản mới phải đọc được Ngọc Giản của Beta (3).

## Thứ tự thực hiện

### [ ] 1. Dựng source khớp Beta (3) (`feat/sync-live`)
- Lấy source theo thứ tự ở mục Bản đích.
- Liệt kê mọi màn và thao tác của Beta (3) mà source chưa có, chờ duyệt rồi mới code.
- Xong khi: bản build cho hình ảnh và hành vi khớp Beta (3); Ngọc Giản xuất từ Beta (3) nhập được.

### [ ] 2. CI và deploy
- Xong khi: test fail thì không deploy; icon và offline chạy trên iPhone; visibility được chủ repo duyệt.

### [ ] 3. Phiên tập trung và nghỉ ngắn (`feat/focus-timer`)
- Tập trung 15 / 25 / 45 phút, nghỉ 5 phút, một phiên mỗi lúc. Lưu thời điểm kết thúc, không đếm bằng biến đếm lùi.
- Hết giờ thì hỏi trước khi check-in. Không hứa thông báo khi app đóng.
- Test: tải lại trang, hủy phiên, qua nửa đêm, backup cũ.

## Để sau beta đầu
Hoàn tác check-in, ngừng theo dõi từ ngày mai, lịch sử theo ngày, Lời Nguyện Tuần, bộ đếm tiến độ, nhiệm vụ tuần, linh thú, pháp bảo trang bị. Chỉ làm khi chủ dự án duyệt.

## Không đưa vào
Cảnh 3D/WebGL, đấu trận, chuyển thế, Đan Độc, tông môn. Ảnh và font phải ghi nguồn và license.

## Cổng ra beta
- [ ] Đồ họa khớp bản tham chiếu.
- [ ] CI xanh.
- [ ] Xuất Ngọc Giản, xóa dữ liệu thử, nhập lại, đối chiếu khớp.
- [ ] Chromium 390x844 và iPhone thật: Home Screen, offline, âm thanh, cuộn, reduced motion.
- [ ] Cập nhật bản đang dùng không mất dữ liệu.
- [ ] Dùng một tuần không mất dữ liệu.
