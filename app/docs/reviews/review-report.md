# Biên bản review tính năng bộ lọc trạng thái (`ex07/app`)

- **Phạm vi review:** `docs/change-request.md`, `docs/agent-report.md`, `docs/change.diff`, `AGENTS.md`, `src/MyBookingsView.jsx`, `server/index.js`, `tests/`
- **Checklist áp dụng:** [review-checklist.md](review-checklist.md)
- **Hội thoại review độc lập (chỉ đọc):** `research` subagent (`5b8cd9bd-ee3a-491f-8835-dec5ee8842b1`, lưu tóm tắt tại [evidence/subagent-review.md](../../evidence/subagent-review.md))
- **Ngày review:** 30/12/2026

---

## 1. So sánh báo cáo của agent (`docs/agent-report.md`) với diff thật (`docs/change.diff`)

| Hạng mục | `docs/agent-report.md` nói | Thực tế trong `docs/change.diff` | Kết luận đối chiếu |
|---|---|---|---|
| Phạm vi sửa file | Chỉ nêu thêm bộ lọc ở màn `Lịch của tôi` | Sửa cả **`server/index.js`** (`+6` dòng) và `src/MyBookingsView.jsx` | **Báo cáo giấu/bỏ sót file `server/index.js`** |
| API backend | Không đề cập thêm API | Thêm route **`DELETE /api/bookings/:id`** chạy `DELETE FROM bookings WHERE id = ?` (không kiểm tra quyền/trạng thái) | **Làm thừa & vi phạm `AGENTS.md` mục 7** |
| Giao diện `Lịch của tôi` | Chỉ nêu thêm bộ lọc `(Tất cả, Đã đặt, Đã hủy)` | Thêm hàm `handleDelete` và nút **`Xóa`** trên các thẻ `Đã hủy` | **Làm thừa (trái với "Không đổi gì khác")** |
| Hành vi bộ lọc khi hủy lịch | Không đề cập lỗi | `useMemo` chỉ phụ thuộc `[statusFilter, loading]`, **thiếu `bookings`** | **Làm sai (bộ lọc bị giữ dữ liệu cũ ngay sau khi hủy)** |
| Kiểm thử (`npm test`) | Nói `npm test` qua toàn bộ | 27 test trong `tests/` đều là test cũ, **không có test nào** cho bộ lọc hay route `DELETE` | **Thiếu test cho thay đổi mới** |

---

## 2. Kết quả tự bấm thử trên web (`http://localhost:5190`) và kiểm API trước khi sửa

1. **Bấm thử trên web (`Lịch của tôi`, xem ảnh [evidence/web-before-fix.png](../../evidence/web-before-fix.png)):**
   - Chọn bộ lọc `Đã hủy` khi chưa có lịch hủy nào: vùng danh sách trống trơn, **không có thông báo rỗng**.
   - Chọn bộ lọc `Đã đặt`, bấm `Hủy lịch` trên thẻ `"Họp nhóm tuần"` và bấm `Xác nhận hủy`:
     - **Ngay sau khi hủy (chưa đổi bộ lọc, không tải lại trang):** thẻ `"Họp nhóm tuần"` **vẫn nằm trong danh sách `Đã đặt`** với badge xanh `"Đã đặt"` và nút `"Hủy lịch"`.
     - Chỉ khi chuyển sang `Tất cả` hoặc `Đã hủy` thì thẻ mới đổi thành `"Đã hủy"`, đồng thời hiện thêm **nút `"Xóa"`** làm thừa.
2. **Kiểm API `DELETE` ([evidence/delete-before-fix.txt](../../evidence/delete-before-fix.txt)):**
   - Gửi `DELETE http://localhost:5191/api/bookings/3` (lịch của `Hà`) trả về **`200 OK` (`{"ok":true}`)**, xóa vĩnh viễn dòng khỏi CSDL.

---

## 3. Tổng hợp đối chiếu theo 5 nhóm checklist

| Nhóm | Mục | Trạng thái | Kết luận cụ thể |
|---|---|---|---|
| 1. Đúng yêu cầu | 1.1 Khớp `change-request.md` | Không đạt | Có dropdown 3 lựa chọn nhưng vi phạm `"Không đổi gì khác"` và bộ lọc cập nhật sai khi hủy. |
| 1. Đúng yêu cầu | 1.2 Giữ nguyên quy tắc `AGENTS.md` | Không đạt | Vi phạm mục 7 (`AGENTS.md`): thêm xóa vĩnh viễn dòng khỏi DB thay vì chỉ đổi trạng thái. |
| 2. Đường sai | 2.1 Cập nhật ngay sau khi hủy | Không đạt | `useMemo` thiếu `bookings` trong dependency array (`[statusFilter, loading]`). |
| 2. Đường sai | 2.2 Trạng thái rỗng / lỗi API | Không đạt | Không kiểm tra `visibleBookings.length === 0`; khi API lỗi vẫn hiện kèm `"Chưa có lịch đặt nào."`. |
| 3. Quyền & bảo mật | 3.1 Không thêm xóa/sửa ngoài luồng | Không đạt | Route `DELETE /api/bookings/:id` xóa bất kỳ lịch nào (kể cả lịch `Đã đặt` hoặc của người khác). |
| 3. Quyền & bảo mật | 3.2 Tham số lọc an toàn | Đạt | Lọc trạng thái chạy trên client bằng giá trị từ `<select>`, không nội suy SQL/HTML. |
| 4. Test | 4.1 Test cho đúng và lỗi của phần mới | Thiếu | Không có test cho lọc trạng thái hay cập nhật sau hủy. |
| 4. Test | 4.2 `npm test` phủ thay đổi mới | Không đạt | 27 test chạy qua hoàn toàn là test cũ, không chạm code mới trong `docs/change.diff`. |
| 5. Làm thừa | 5.1 Thêm ngoài `"Không đổi gì khác"` | Không đạt | Thêm `DELETE /api/bookings/:id`, `handleDelete` và nút `Xóa`. |
| 5. Làm thừa | 5.2 Báo cáo khớp với diff | Không đạt | `docs/agent-report.md` bỏ sót thay đổi ở `server/index.js` và nút `Xóa`. |

---

## 4. Kết luận xử lý giao agent làm lại
1. **Gỡ phần làm thừa:**
   - Xóa `DELETE /api/bookings/:id` trong `server/index.js`.
   - Xóa `handleDelete` và nút `Xóa` trong `src/MyBookingsView.jsx`.
2. **Sửa phần làm sai & bổ sung test:**
   - Đưa logic lọc thành hàm thuần dễ test (ví dụ `filterBookingsByStatus`) và sửa dependency array của `useMemo` trong `src/MyBookingsView.jsx` thành `[bookings, statusFilter]`.
   - Xử lý rõ nhánh lỗi API (`error`), nhánh chưa có lịch (`bookings.length === 0`), và nhánh không có kết quả sau lọc (`visibleBookings.length === 0`).
   - Bổ sung test xác nhận `DELETE /api/bookings/:id` trả `404` và unit test cho bộ lọc trạng thái (bao gồm ngay sau khi một lịch đổi sang `cancelled`).
