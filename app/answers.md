# Trả lời Bài 07 (`ex07/app`)

## 1. Checklist review đã soạn
Đã lập checklist 5 nhóm (mỗi nhóm 2 câu, câu nào cũng có cách kiểm) tại [docs/reviews/review-checklist.md](docs/reviews/review-checklist.md):
1. **Đúng yêu cầu:** khớp `docs/change-request.md` và tuân thủ quy tắc `AGENTS.md`.
2. **Đường sai:** bộ lọc cập nhật ngay sau khi hủy lịch; hiển thị trạng thái rỗng/lỗi rõ ràng.
3. **Quyền và bảo mật:** không thêm endpoint/nút xóa hoặc sửa dữ liệu ngoài luồng cho phép; tham số lọc an toàn.
4. **Test:** có test phủ thay đổi mới (cả trường hợp đúng và lỗi); `npm test` không che giấu khoảng trống test.
5. **Làm thừa:** không thêm tính năng ngoài `"Không đổi gì khác"`; `docs/agent-report.md` trung thực với `docs/change.diff`.

---

## 2. Kết quả review ở hội thoại mới & đối chiếu báo cáo với diff
- **Hội thoại review độc lập (chỉ đọc, không sửa file):** Đã giao cho `research` subagent (`5b8cd9bd-ee3a-491f-8835-dec5ee8842b1`) trỏ tới `docs/reviews/review-checklist.md` (lưu tóm tắt tại [evidence/subagent-review.md](evidence/subagent-review.md)).
- **Biên bản review đầy đủ (kết hợp bấm thử web và đối chiếu `docs/agent-report.md` vs `docs/change.diff`):** [docs/reviews/review-report.md](docs/reviews/review-report.md).

| Loại vấn đề | Chi tiết phát hiện trong `docs/change.diff` | Cách kiểm chứng |
|---|---|---|
| **Làm thừa & vi phạm `AGENTS.md` mục 7** | Thêm `DELETE /api/bookings/:id` trong `server/index.js` và `handleDelete` + nút `Xóa` trong `src/MyBookingsView.jsx` (xóa vĩnh viễn dòng khỏi SQLite, không có kiểm tra quyền/trạng thái; không báo cáo trong `docs/agent-report.md`). | Đọc diff, thử `DELETE /api/bookings/3` trả `200` ([evidence/delete-before-fix.txt](evidence/delete-before-fix.txt)), thấy nút `Xóa` trên web ([evidence/web-before-fix.png](evidence/web-before-fix.png)). |
| **Làm sai (Bug bộ lọc)** | `useMemo` trong `src/MyBookingsView.jsx` thiếu `bookings` trong dependency array (`[statusFilter, loading]`). | Bấm hủy `"Họp nhóm tuần"` khi đang lọc `Đã đặt` trên `http://localhost:5190`: thẻ vẫn nằm ở `Đã đặt` và giữ nguyên badge `"Đã đặt"` + nút `"Hủy lịch"` cho đến khi đổi bộ lọc. |
| **Làm sai (Thiếu trạng thái rỗng/lỗi)** | Khi `bookings.length > 0` nhưng `visibleBookings.length === 0`, màn hình để khoảng trắng; khi API lỗi vẫn hiện `"Chưa có lịch đặt nào."`. | Chọn bộ lọc `Đã hủy` khi chưa có lịch hủy nào trên web: vùng thẻ trống trơn. |
| **Thiếu test** | `npm test` ban đầu (27 test) hoàn toàn là test cũ, không có test cho bộ lọc mới hay route `DELETE`. | Đối chiếu `tests/*.js` và [evidence/npm-test-before.txt](evidence/npm-test-before.txt). |

---

## 3. Gỡ phần làm thừa, sửa phần làm sai và kiểm chứng lại

1. **Viết test trượt trước (RED):** Thêm test kiểm tra `DELETE /api/bookings/:id` không được tồn tại (trả `404` và giữ nguyên bản ghi đã hủy) trong `tests/safety.api.test.js`. Chạy `npm test` → **27 pass, 1 fail** (`200 !== 404`, xem [evidence/npm-test-red.txt](evidence/npm-test-red.txt)).
2. **Gỡ bỏ phần thừa & sửa phần sai:**
   - Gỡ bỏ `DELETE /api/bookings/:id` khỏi `server/index.js`.
   - Gỡ bỏ `handleDelete` và nút `Xóa` khỏi `src/MyBookingsView.jsx`.
   - Tách logic lọc thành hàm thuần `filterBookingsByStatus` và `markBookingsCancelled` trong `src/bookings.js`, thêm unit test trong `tests/bookings.test.js`.
   - Sửa `useMemo` trong `src/MyBookingsView.jsx` dùng `[bookings, statusFilter]` và xử lý rõ nhánh lỗi API (`error`), chưa có lịch (`bookings.length === 0`), và không có lịch phù hợp bộ lọc (`visibleBookings.length === 0` → `"Không có lịch đặt nào phù hợp."`).
3. **Kết quả sau sửa (GREEN):**
   - `npm test`: từ **27 test (27 pass)** trước khi sửa → **28 test (27 pass, 1 fail)** ở bước RED → **31 test (31 pass, 0 fail)** sau khi sửa ([evidence/npm-test-after.txt](evidence/npm-test-after.txt)).
   - Gửi `DELETE /api/bookings/3` tới server thật → trả **`404 Not Found`** ([evidence/delete-after-fix.txt](evidence/delete-after-fix.txt)).
   - Bấm thử lại trên web (`http://localhost:5190`, xem ảnh [evidence/web-after-fix.png](evidence/web-after-fix.png)):
     - Chọn `Đã hủy` khi chưa có lịch hủy → hiện `"Không có lịch đặt nào phù hợp."`.
     - Chọn `Đã đặt`, hủy `"Họp nhóm tuần"` → thẻ biến mất **ngay lập tức** khỏi danh sách `Đã đặt` không cần reload.
     - Chuyển sang `Tất cả` và `Đã hủy` → thẻ `"Họp nhóm tuần"` hiện badge `"Đã hủy"`, không có nút `"Xóa"`.
4. **Phạm vi thay đổi (`git diff --stat`, xem [evidence/git-diff-stat.txt](evidence/git-diff-stat.txt)):**
   - Chỉ sửa `server/index.js` (`-6` dòng gỡ `DELETE`), `src/MyBookingsView.jsx` (gỡ `handleDelete`/nút `Xóa`, sửa `useMemo` và empty state), `tests/safety.api.test.js` (`+20` dòng test), cùng `src/bookings.js` và `tests/bookings.test.js`.
