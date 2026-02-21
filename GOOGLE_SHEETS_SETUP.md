# 📊 Google Sheets Integration Guide

Hướng dẫn chi tiết để tích hợp QuickCopy với Google Sheets và tự động thêm từ vựng vào sheet của bạn.

## 🎯 Tính năng

- ✅ Tự động thêm từ vựng vào Google Sheet chỉ với 1 click
- ✅ Tự động kiểm tra và bỏ qua từ trùng lặp (case-insensitive)
- ✅ Thêm vào cuối sheet (append mode)
- ✅ Test connection không để lại dữ liệu thừa
- ✅ Hoàn toàn miễn phí, không cần API key
- ✅ Dữ liệu lưu trong Google Sheet của bạn, an toàn và riêng tư

## 📋 Yêu cầu

- Tài khoản Google (Gmail)
- Google Sheet (miễn phí)
- QuickCopy Chrome Extension đã cài đặt

---

## 🚀 Hướng dẫn Setup (Chi tiết từng bước)

### **Bước 1: Tạo Google Sheet**

1. Truy cập [Google Sheets](https://sheets.google.com)
2. Click **"Blank"** (biểu tượng + màu trắng) để tạo sheet mới
3. Đặt tên cho sheet (ví dụ: "My Vocabulary")

**TÙY CHỌN**: Tạo header cho sheet đẹp hơn:
- Cell A1: nhập "Word/Phrase"
- Format header: Bold, background màu, center align
- Freeze row 1 để header luôn hiển thị

---

### **Bước 2: Mở Apps Script Editor**

1. Trong Google Sheet vừa tạo, click menu **Extensions** (Tiện ích mở rộng)
2. Click **Apps Script**
3. Một tab mới sẽ mở ra với Apps Script editor

---

### **Bước 3: Paste Script Code**

1. **XÓA** toàn bộ code mặc định (thường là `function myFunction() {}`)
2. Mở file `GoogleAppsScript.gs` trong folder QuickCopy
3. **COPY** toàn bộ nội dung file
4. **PASTE** vào Apps Script editor

Hoặc copy trực tiếp từ instructions modal trong extension (click Settings → "How to set this up?")

5. Click **💾 icon (Save)** hoặc Ctrl+S để lưu
6. Đặt tên project (ví dụ: "QuickCopy Integration")

---

### **Bước 4: Deploy Web App**

1. Click nút **Deploy** (góc trên bên phải)
2. Chọn **"New deployment"**

3. Click **⚙️ gear icon** bên cạnh "Select type"
4. Chọn **"Web app"**

5. Cấu hình deployment:
   - **Description**: "QuickCopy Webhook" (tùy chọn)
   - **Execute as**: **Me** (your-email@gmail.com)
   - **Who has access**: **Anyone** ⚠️ QUAN TRỌNG!

6. Click **Deploy**

---

### **Bước 5: Authorize (Cấp quyền)**

Lần đầu deploy, Google sẽ yêu cầu authorize:

1. Popup hiện ra → Click **Review permissions**
2. Chọn tài khoản Google của bạn
3. Màn hình cảnh báo xuất hiện:
   - Click **"Advanced"** (Nâng cao)
   - Click **"Go to [Project Name] (unsafe)"**  
     *(Đừng lo, đây là script của bạn, hoàn toàn an toàn)*
4. Click **Allow** (Cho phép)

**Tại sao "unsafe"?**  
Google hiển thị cảnh báo này vì script chưa được verify chính thức. Nhưng script do BẠN tạo và chỉ BẠN sử dụng, hoàn toàn an toàn.

---

### **Bước 6: Copy Webhook URL**

Sau khi deploy thành công:

1. Popup "Deployment" hiện ra
2. Tìm **"Web app URL"**:
   ```
   https://script.google.com/macros/s/AKfycbz.../exec
   ```
3. Click **📋 Copy** icon
4. Hoặc select và Ctrl+C để copy URL
5. Click **Done**

**LƯU Ý**: Hãy giữ URL này, sẽ cần dùng ở bước tiếp theo!

---

### **Bước 7: Configure trong QuickCopy Extension**

1. Mở QuickCopy extension (click icon hoặc mở tab đã lưu từ)
2. Click **⚙️ Settings** button
3. Tìm mục **"Google Sheets Integration"**
4. **Paste webhook URL** vào ô input
5. Click **💾 Save**
6. *(Tùy chọn)* Click **🧪 Test Connection** để kiểm tra

Nếu test thành công, bạn sẽ thấy dòng "[TEST] Connection successful" xuất hiện trong Google Sheet!

---

### **Bước 8: Hoàn tất! 🎉**

Setup đã xong! Bây giờ bạn có thể:

1. Lưu từ vào extension như bình thường (right-click → Save word/phrase)
2. Khi muốn thêm vào Google Sheet, click nút **📊 Add to Sheet**
3. Tất cả từ trong danh sách sẽ tự động được thêm vào sheet!

---

## 🧪 Test & Troubleshooting

### Test kết nối

Trong extension Settings, click **🧪 Test Connection**:
- ✅ Thành công: Sheet sẽ có dòng "[TEST] Connection successful"
- ❌ Thất bại: Kiểm tra lại webhook URL và deployment settings

### Lỗi thường gặp

#### **1. "Failed to connect"**
- **Nguyên nhân**: URL sai hoặc chưa deploy
- **Giải pháp**: 
  - Kiểm tra URL có đúng format `https://script.google.com/macros/s/.../exec`
  - Đảm bảo đã click Deploy (không phải chỉ Save)

#### **2. Không thấy data trong Sheet**
- **Nguyên nhân**: Deployment setting "Who has access" không phải "Anyone"
- **Giải pháp**:
  - Vào Apps Script editor
  - Click Deploy → Manage deployments
  - Edit deployment → Đổi "Who has access" thành "Anyone"
  - Click Deploy

#### **3. "Authorization required"**
- **Nguyên nhân**: Chưa authorize script
- **Giải pháp**: Làm lại Bước 5 (Authorize)

#### **4. Data không xuất hiện ngay**
- **Nguyên nhân**: Google có thể delay vài giây
- **Giải pháp**: Refresh Google Sheet sau 5-10s

---

## 🛠️ Tùy chỉnh Script (Advanced)

### Setup Sheet với Header đẹp

Trong Apps Script editor, chạy function `setupVocabularySheet()`:

1. Trong editor, chọn function dropdown → chọn **setupVocabularySheet**
2. Click ▶️ **Run**
3. Sheet sẽ có header được format đẹp

### Xóa từ trùng lặp

Chạy function `removeDuplicates()`:
- Tự động xóa các từ bị trùng (case-insensitive)
- Giữ entry đầu tiên, xóa các entry sau

### Sắp xếp từ A-Z

Chạy function `sortVocabulary()`:
- Sắp xếp tất cả từ theo thứ tự alphabet

### Thay đổi Sheet đích

Mặc định script ghi vào **active sheet** (sheet đang mở).

Để chỉ định sheet cụ thể, thay dòng:
```javascript
var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
```

Thành:
```javascript
var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Vocabulary");
```
*(Thay "Vocabulary" bằng tên sheet của bạn)*

### Thêm cột khác (ví dụ: Definition, Example)

Nếu bạn muốn thêm các cột trống để sau đó điền definition hoặc example:

Sửa dòng trong function `doPost`:
```javascript
sheet.appendRow([word]);
```

Thành:
```javascript
sheet.appendRow([word, '', '']); // Thêm 2 cột trống cho Definition và Example
```

**Lưu ý**: Script hiện tại đã tích hợp sẵn duplicate checking! Nếu từ đã tồn tại trong sheet (case-insensitive), sẽ tự động bỏ qua.

---

## 🔐 Bảo mật & Quyền riêng tư

### URL có an toàn không?

- ✅ **CÓ**: Chỉ người có URL mới gọi được webhook
- ✅ URL dài và random, rất khó đoán
- ✅ Không chứa thông tin cá nhân
- ⚠️ **LƯU Ý**: Không share URL công khai

### Ai có thể truy cập Sheet?

- Chỉ BẠN và những người bạn share Sheet
- Script chạy với quyền của BẠN ("Execute as: Me")
- Extension chỉ GHI data, không ĐỌC được data trong Sheet

### Thu hồi quyền truy cập

Nếu muốn revoke webhook:

**Cách 1**: Undeploy web app
1. Apps Script editor → Deploy → Manage deployments
2. Click ⋮ (menu) → Archive
3. Webhook URL sẽ không hoạt động nữa

**Cách 2**: Xóa URL trong extension
1. QuickCopy Settings
2. Xóa webhook URL → Save
3. Extension không thể gửi data nữa

---

## 💡 Tips & Best Practices

### 1. Tạo sheet riêng cho từ vựng
Đừng mix với data khác để dễ quản lý.

### 2. Backup định kỳ
- File → Download → CSV hoặc Excel
- Hoặc dùng Google Takeout

### 3. Sử dụng Filter & Sort
- Sheet có thể filter, sort, search rất mạnh
- Tạo các view khác nhau cho mục đích học tập

### 4. Tích hợp với công cụ khác
- Import vào Anki để học flashcard
- Export ra Quizlet
- Dùng Google Sheets Add-ons cho dictionary lookup

### 5. Tự động hóa thêm
- Dùng Apps Script trigger để gửi email hàng tuần với từ mới
- Tạo chart để track tổng số từ vựng đã học
- Thêm cột timestamp nếu muốn theo dõi thời gian học
- Integration với Google Calendar để nhắc review từ

---

## 📚 Resources

- [Google Apps Script Documentation](https://developers.google.com/apps-script)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [Chrome Extension Developer Guide](https://developer.chrome.com/docs/extensions/)

---

## 🆘 Cần Hỗ trợ?

Nếu gặp vấn đề:
1. Đọc lại hướng dẫn cẩn thận
2. Check phần Troubleshooting
3. Kiểm tra Console trong Apps Script (View → Logs)
4. Thử xóa và tạo lại deployment

---

**Happy Learning! 🚀📖**
