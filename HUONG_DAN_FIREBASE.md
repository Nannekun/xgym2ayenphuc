# Hướng dẫn kết nối Firebase Cloud cho XGYM PRO FITNESS (2A Yên Phúc)

Hiện tại web chạy sẵn ở **Chế độ Demo / Offline** (lưu trực tiếp trên trình duyệt) để bạn trải nghiệm và chỉnh sửa theo thực tế phòng tập.

Khi cần **đồng bộ thời gian thực cho 100 – 200+ học viên, PT và máy tính lễ tân**, bạn tạo 1 dự án Firebase miễn phí (tương tự app tiếng Trung):

1. Truy cập https://console.firebase.google.com → **Create a project** (VD: `xgym-2a-yen-phuc`).
2. Bật **Authentication → Email/Password** và tạo **Firestore Database** (chọn server `asia-southeast1` Singapore).
3. Vào **Project Settings → Your apps → Web (`</>`)** để lấy 6 dòng `firebaseConfig`.
4. Dán 6 dòng đó vào file `src/firebaseConfig.ts` (hoặc gửi cho trợ lý dán và đẩy cập nhật lên GitHub).
