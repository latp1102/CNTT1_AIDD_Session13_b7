# Checklist review tính năng mới (Ứng dụng Đặt phòng họp)

Dùng để review thay đổi của tính năng dựa trên `docs/change-request.md`, `docs/agent-report.md`, `docs/change.diff` và `AGENTS.md`.

## 1. Đúng yêu cầu
1. **Giao diện và lựa chọn bộ lọc có khớp `docs/change-request.md` không?** (Màn `Lịch của tôi` có bộ lọc trạng thái gồm đúng 3 lựa chọn `Tất cả`, `Đã đặt`, `Đã hủy` và lọc đúng từng nhóm).
   - **Cách kiểm:** Mở màn `Lịch của tôi` trên web (`http://localhost:5190`), lần lượt chọn `Tất cả`, `Đã đặt`, `Đã hủy` và đối chiếu thẻ hiển thị với dữ liệu trả về từ `GET /api/bookings?owner=Nam`.
2. **Mọi màn hình khác và quy tắc trong `AGENTS.md` có được giữ nguyên không?** (Không phá vỡ hiển thị thẻ, ngày `DD/MM/YYYY`, hủy lịch bằng đổi trạng thái).
   - **Cách kiểm:** Đọc `docs/change.diff` và bấm kiểm tra cả 3 tab (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`) trên web đối chiếu từng mục trong `AGENTS.md`.

## 2. Đường sai
1. **Bộ lọc có tự cập nhật đúng ngay sau khi thao tác hủy một lịch không?** (Không giữ danh sách cũ khi state `bookings` thay đổi, ví dụ đang chọn `Đã đặt` rồi bấm `Hủy lịch`).
   - **Cách kiểm:** Ở màn `Lịch của tôi`, chọn lọc `Đã đặt` (hoặc `Tất cả`), bấm `Hủy lịch` một thẻ tương lai và xác nhận hủy; quan sát danh sách ngay lập tức không cần tải lại trang, đồng thời kiểm tra dependency array của `useMemo`/`useEffect` trong `src/MyBookingsView.jsx`.
2. **Trạng thái rỗng khi lọc không có kết quả hoặc khi API lỗi có hiển thị rõ ràng không?**
   - **Cách kiểm:** Chọn bộ lọc `Đã hủy` khi chưa có lịch nào bị hủy (hoặc kiểm tra nhánh render `visibleBookings.length === 0` trong `src/MyBookingsView.jsx`) để xem giao diện có hiện thông báo rõ ràng thay vì khoảng trắng trống.

## 3. Quyền và bảo mật
1. **Có endpoint hay nút thao tác mới nào cho phép sửa/xóa dữ liệu ngoài luồng cho phép hoặc xóa vĩnh viễn lịch sử đặt phòng không?** (Đặc biệt kiểm tra có vi phạm quy tắc `AGENTS.md` mục 7: hủy lịch chỉ đổi trạng thái, không xóa dòng).
   - **Cách kiểm:** Đọc toàn bộ `docs/change.diff` phần `server/index.js` tìm route mới (`DELETE`, `PUT`, `PATCH`), thử gửi `curl -X DELETE http://localhost:5191/api/bookings/1` và kiểm tra DB xem dòng dữ liệu có bị xóa mất hay không.
2. **Tham số lọc và dữ liệu gửi lên API có được xử lý an toàn không?** (Không ghép chuỗi SQL, không truyền dữ liệu chưa kiểm soát).
   - **Cách kiểm:** Kiểm tra phần lọc mới trên frontend/backend trong `docs/change.diff` xem có truyền tham số hay nội suy HTML/SQL không an toàn hay không.

## 4. Test
1. **Phần code mới thêm/sửa có test tương ứng cho cả trường hợp đúng lẫn trường hợp lỗi không?**
   - **Cách kiểm:** Đối chiếu `docs/change.diff` với thư mục `tests/` xem có test nào kiểm tra hành vi vừa thêm (lọc trạng thái, cập nhật sau hủy) hay chỉ có test cũ chạy lại.
2. **Báo cáo `npm test` qua hết có thực sự phủ đến thay đổi mới trong `docs/change.diff` không?**
   - **Cách kiểm:** Chạy `npm test`, đọc danh sách các test case trong `tests/` để xác nhận test không bị bỏ qua hoặc thiếu hoàn toàn cho tính năng vừa thêm.

## 5. Làm thừa
1. **Diff có thêm tính năng, nút bấm, API hoặc thay đổi nào không được yêu cầu trong `docs/change-request.md` ("Không đổi gì khác") không?**
   - **Cách kiểm:** So từng hunk trong `docs/change.diff` và `git status` với từng câu trong `docs/change-request.md`; đánh dấu mọi file/route/nút UI nằm ngoài yêu cầu.
2. **Báo cáo `docs/agent-report.md` có giấu hoặc bỏ sót thay đổi thật trong `docs/change.diff` không?**
   - **Cách kiểm:** Đối chiếu từng thay đổi thực tế thấy trong `docs/change.diff` với nội dung liệt kê trong `docs/agent-report.md`.
