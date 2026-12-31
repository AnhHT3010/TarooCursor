# TarooCursor

[![Tải cho macOS v0.2.1](https://img.shields.io/badge/T%E1%BA%A3i%20cho%20macOS-v0.2.1-2566f5?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/AnhHT3010/TarooCursor/releases/download/v0.2.1/TarooCursor-0.2.1.zip)

macOS 14 trở lên · Apple Silicon và Intel · Tệp ZIP chứa `TarooCursor.app`

[English](README.md) · [Tải ứng dụng](https://github.com/AnhHT3010/TarooCursor/releases) · [Hướng dẫn đóng góp](CONTRIBUTING.md)

TarooCursor là bạn đồng hành trên màn hình Mac. Nhân vật chạy theo chuột, phản ứng khi bạn bấm hoặc kéo tệp, đậu lên cửa sổ và có thể thay hình con trỏ. Ứng dụng có giao diện tiếng Việt.

![Sáu nhân vật TarooCursor ở năm góc nhìn](tai-nguyen/gioi-thieu/nhan-vat.webp)

## Tải và cài đặt

| Nền tảng | Phiên bản và kiến trúc | Gói cài đặt |
| --- | --- | --- |
| macOS 14 Sonoma, macOS 15 Sequoia, macOS 26 Tahoe | Tối thiểu macOS 14.0, hỗ trợ Apple Silicon (arm64) và Intel (x86_64) | Một gói Universal `TarooCursor-<phiên bản>.zip` |
| macOS 13 Ventura trở xuống | Dưới phiên bản tối thiểu | — |
| Windows 10 và 11 | Chưa hỗ trợ | Chưa có bộ cài |

Các phiên bản macOS trên là phạm vi theo cấu hình build. GitHub Actions chạy build trên macOS 15. Bạn có thể đề xuất làm bản Windows qua [GitHub Issues](https://github.com/AnhHT3010/TarooCursor/issues).

### Cài trên macOS

1. Bấm nút tải ở đầu trang để lấy `TarooCursor-0.2.1.zip`. Xem các phiên bản khác trong [GitHub Releases](https://github.com/AnhHT3010/TarooCursor/releases).
2. Bấm đúp tệp ZIP trong Finder để giải nén, rồi kéo `TarooCursor.app` vào **Applications** (Ứng dụng).
3. Mở TarooCursor từ **Ứng dụng**. Biểu tượng TarooCursor sẽ hiện trên thanh menu macOS để bạn chọn nhân vật hoặc mở **Cài đặt…**.

Gói mặc định được ký ad-hoc. Nếu macOS chặn bản tải mà bạn tin cậy, xem cách mở trong **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**. [Hướng dẫn của Apple](https://support.apple.com/vi-vn/102445)

Để cập nhật, chọn **Thoát TarooCursor** trên thanh menu rồi thay app trong **Applications**. Để gỡ, thoát app rồi xóa `/Applications/TarooCursor.app`. Nếu muốn xóa cả cài đặt cá nhân, xóa thêm `~/Library/Application Support/TarooCursor`.

## Tính năng

- Chọn Taroo, mèo, thỏ, hamster phi hành gia, vịt, thú mỏ vịt thám tử hoặc capybara chủ tịch. Bạn cũng có thể tạo nhân vật từ ảnh hoặc emoji.
- Mỗi nhân vật phản ứng theo cách riêng. Mèo cào vào chỗ bấm, capybara đóng dấu và thỏ kéo xe cà rốt theo tệp.
- Tùy chỉnh hình dáng, màu, kích thước, góc xoay và emoji gắn lên con trỏ.
- Đặt lời nhắc uống nước, vận động và nghỉ mắt.

## Dựng từ mã nguồn

Cần máy Mac chạy macOS 14 trở lên, Xcode có Swift 5.10 trở lên, Node.js 20+ và pnpm. CI dùng Node.js 22 và pnpm 10.

```bash
git clone https://github.com/AnhHT3010/TarooCursor.git
cd TarooCursor
pnpm install --frozen-lockfile
pnpm app
open ra/TarooCursor.app
```

Dùng `pnpm cai` để dựng, cài vào `/Applications` và mở app. Lệnh này thay thế bản đã cài tại đường dẫn đó.

### Xuất gói phát hành macOS

```bash
pnpm install --frozen-lockfile
./scripts/dong-goi.sh --phat-hanh
```

Lệnh tạo bản Universal tại `ra/TarooCursor.app` và gói `ra/TarooCursor-<phiên bản>.zip`. Tên gói lấy phiên bản trong [package.json](package.json). Có thể đặt `KY="Developer ID Application: …"` khi chạy lệnh để ký bằng chứng chỉ Developer ID trên máy. Công chứng với Apple là bước riêng.

[Workflow GitHub Actions](.github/workflows/dung.yml) lưu ZIP dưới dạng artifact. Khi đẩy tag `v*`, workflow còn tạo bản GitHub Release ở trạng thái **Draft**. Người duy trì có thể đặt tag khớp với phiên bản gói, kiểm tra ZIP và ghi chú phát hành, rồi công bố bản nháp để người dùng tải trong Releases.

## Đóng góp

Bạn có thể báo lỗi, góp ý tính năng, bổ sung tài liệu, sửa mã hoặc đóng góp tranh gốc bằng tiếng Việt hoặc tiếng Anh.

1. Tìm trong [Issues](https://github.com/AnhHT3010/TarooCursor/issues) xem đã có báo cáo tương tự chưa. Khi báo lỗi, ghi phiên bản app, phiên bản macOS, loại chip và các bước tái hiện.
2. Dùng fork hoặc nhánh bạn có quyền đẩy lên. Chạy các lệnh trong [CONTRIBUTING.md](CONTRIBUTING.md).
3. Mở [pull request](https://github.com/AnhHT3010/TarooCursor/pulls), mô tả thay đổi và kết quả kiểm tra. Kèm ảnh hoặc video ngắn nếu thay đổi giao diện hay chuyển động.

## Quyền riêng tư

Ứng dụng không xin thêm quyền hệ thống và không gửi yêu cầu mạng. Các công tắc bên dưới cho bạn chọn tín hiệu mà app được đọc.

## Bật tắt tính năng

Mục **Tính năng** trong Cài đặt, và menu trên thanh menu, có công tắc chung cho mọi nhân vật. Nhóm "App được biết gì" là công tắc thật: tắt thì `San.batDauNghe` không đăng ký tín hiệu đó nữa.

| Công tắc | Tắt thì |
|---|---|
| Thay con trỏ chuột | trả con trỏ gốc của máy, nhân vật vẫn chạy theo |
| Hiệu ứng ở chỗ bấm | không còn sao nổ, vết cào, con dấu |
| Vuốt và nhấc nhân vật | cú bấm đi xuyên qua nhân vật |
| Lời nhắc | mọi lời nhắc im |
| Cú bấm chuột, Cuộn trang, Gõ phím, Sao chép, Kéo tệp và cửa sổ, Vị trí các cửa sổ | app ngừng đọc tín hiệu đó |
| Vẽ nhẹ hơn khi dùng pin (mặc định tắt) | |

Từng con còn có công tắc riêng ở mục Hành vi. Kiểm: `python3 scripts/kiem-tinh-nang.py <thư mục tạm>`.

## Các phần

| Chỗ | Việc |
|---|---|
| `app/Sources/TarooCursor/ConTro.swift` | Vẽ con trỏ, thay con trỏ cả máy, trả lại hình gốc |
| `app/Sources/TarooCursor/San.swift` | Lớp trong suốt phủ màn hình; đọc chuột, cuộn, cửa sổ; ô nhỏ để bắt cú bấm vào nhân vật |
| `app/Sources/TarooCursor/DieuHanh.swift` | Thanh menu, phím tắt, lúc nào hiện hay ẩn, lời nhắc |
| `app/Sources/TarooCursor/ManCaiDat.swift` | Màn Cài đặt |
| `app/Sources/TarooCursor/Kho.swift` | Lưu lựa chọn ở `~/Library/Application Support/TarooCursor/cai-dat.json` |
| `web/san.ts` | Đổi tin từ app thành sự kiện DOM cho nhân vật, bong bóng nói, nhịp vẽ |
| `web/cai-dat.ts`, `web/man-lam-viec.ts` | Màn Cài đặt; sân chơi là một màn hình làm việc đúng cỡ 1:1 |
| `nhan-vat/kieu.ts` | Hợp đồng một nhân vật phải làm đủ |
| `nhan-vat/taroo/` | Taroo, vẽ bằng code. `may/` là bản chép bộ máy từ Stride |
| `nhan-vat/khop/` | Bộ khớp của sáu con: mèo, thỏ, hamster, vịt, thú mỏ vịt, capybara |
| `nhan-vat/thu/` | Danh sách sáu con, ảnh mẫu, dải khung cũ |
| `nhan-vat/nhan-dan/` | Phần sống chung (chạy, bay, ngủ, bị nhấc) và nhân vật người dùng thêm từ ảnh hay emoji |

## Tương tác với tay bạn

`San.swift` nhận ra bạn đang làm gì, `web/tuong-tac.ts` vẽ đồ nối nhân vật với con trỏ. Tắt được ở Hành vi và Tính năng.

| Bạn làm | Nhận ra nhờ | Nhân vật |
|---|---|---|
| Nhấn giữ nút | con trỏ đang là bàn tay | dậm xuống cùng bạn, thả thì bật lên |
| Kéo tệp, ảnh, chữ, đường dẫn | khay kéo thả của hệ thống vừa đổi, chỉ xem loại | chạy tới áp tay vào góc món đồ thật (macOS vẽ nó ở con trỏ), đẩy tới chỗ thả rồi mừng |
| Kéo, kéo giãn cửa sổ | cửa sổ dưới con trỏ đổi chỗ, đổi cỡ | cầm dây kéo phụ |
| Bôi đen chữ | con trỏ gõ chữ và đang kéo | ngồi nhìn theo |

Đang kéo hay giữ nút thì mọi phản ứng khác (lắc, vuốt, bấm, cuộn, gõ, đổi con trỏ, lời nhắc) đứng ngoài tới khi thả tay: `ban()` trong `web/san.ts`, `khoa()` của Taroo. Đường bám theo tay nằm ở `nhan-vat/bam.ts`. Đo độ mượt: `scripts/do-muot.py <thư mục tạm>`.

## Sáu con vật ráp khớp

Codex vẽ mảnh rời (sáu cái đầu khác nét mặt, thân, tay, chân, đuôi), `nhan-vat/khop/` ráp lại và uốn bằng lưới WebGL. Động tác là hàm liên tục của thời gian nên mỗi khung màn hình là một dáng khác nhau, và ngắt giữa chừng cũng không nhảy hình.

```
scripts/khop/ve.sh [<con>/dau <con>/than ...]        # nhờ Codex vẽ tờ còn thiếu
python3 scripts/khop/ghep.py [con ...]               # cắt mảnh, ráp theo số đo ở scripts/khop/khop.json
scripts/khop/dai.sh <con> <ảnh ra> <số cột> <động tác ...>   # dựng dải khung để soi bằng mắt
npx esbuild scripts/khop/do-nhay.ts --bundle --platform=node | node   # đo chỗ nhảy hình
```

- `nhan-vat/khop/dong-tac.ts`: mọi động tác, `RIENG` là trò riêng từng con. `hinh.ts`: ráp và nối dáng. `luoi.ts`: vẽ lưới.
- `nhan-vat/khop/goc/`: tranh Codex. `nhan-vat/khop/tranh/`: mảnh đã cắt. Con nào có tệp ở đây thì dùng khớp, chưa có thì phát dải khung cũ ở `nhan-vat/thu/khung/`.
- Nết riêng từng con ở `nhan-vat/khop/rieng.ts` (dáng, bảng `CU` cho đường đi, bảng `NET` cho lượt đòn), chỗ bám vào tệp ở `keo.ts`, dấu vết ở chỗ bấm ở `web/hieu-ung.ts`:

| Con | Bấm trái (xoay vòng) | Bấm dồn dập | Kéo tệp |
|---|---|---|---|
| Mèo | vồ mồi, khều ba cái | cào liên hồi | móc đuôi vào đáy tệp, đu ngược |
| Thỏ | nhảy cao giậm chân, ném cà rốt | gõ chân | nhảy phía trước kéo xe cà rốt, tệp ngồi trong xe |
| Hamster | cắm cờ, bay quỹ đạo | húc mũ | bay phản lực kéo bằng dây |
| Vịt | mổ ba cái, trượt bụng toé nước | mổ nhanh | mỏ cặp góc tệp, vỗ cánh |
| Thú mỏ vịt | quật đuôi, soi kính lúp | vỗ đuôi | đứng trên tệp như lướt ván |
| Capybara | đóng dấu, ký tên | đóng dấu liên tục | đội tệp trên đầu |

Việc hằng ngày cũng mỗi con một nếp (`nhan-vat/khop/nep.ts`):

| Con | Sao chép | Gõ phím | Cuộn trang | Ngồi, ngủ |
|---|---|---|---|---|
| Mèo | nhảy vào hộp giơ tờ giấy | giẫm phím laptop | đẩy cuộn len | thu chân, ngủ trong hộp |
| Thỏ | tách một cà rốt thành hai | gõ trống | lộn vòng | gặm cà rốt, ôm gối |
| Hamster | nhét giấy vào ba lô | bấm bảng điều khiển | chạy bánh xe | ngồi thiền lơ lửng, trôi lềnh bềnh |
| Vịt | đẻ trứng | mổ phím máy tính bằng mỏ | ngồi phao bơi | nằm ổ rơm |
| Thú mỏ vịt | ghi sổ tay | máy chữ | bung ô lơ lửng | đọc sổ, sụp mũ ngủ |
| Capybara | giơ văn bản có dấu | ngồi bàn gõ laptop, nhấp trà | trượt ghế văn phòng | ngồi ghế xoay |

Mỗi con có năm góc nhìn thật (thẳng mặt, chếch, ngang, chếch sau, lưng), bên trái là ảnh soi gương. Giữa hai góc thì tranh biến hình theo lưới do `scripts/khop/noi.py` tính sẵn; mắt, miệng, tai khớp nhau nhờ `scripts/khop/moc-mat.json`. Soi bằng `WK=... python3 scripts/khop/xoay.py ra.png dung`. Riêng tờ thân của mèo do `scripts/khop/than-meo.py` dựng từ tranh có sẵn.

- `WK` là trình duyệt ẩn để chụp, dựng bằng `swiftc -O scripts/khop/wk.swift -o wk`.
- Kiểm phản ứng từng con, không đụng chuột thật: `WK=<wk> python3 scripts/khop/kiem-an.py <con ...>`.
- Soi phim: `WK=<wk> scripts/khop/phim.py <con> ra.png bam bam don phai keo keotha giu`.

## Cập nhật Taroo từ Stride

Chỉ người giữ kho cần mục này. Taroo sinh ra ở một dự án khác tên Stride. Sửa bộ máy ở repo Stride rồi chạy `./scripts/dong-bo-taroo.sh`. Đừng sửa tay trong `nhan-vat/taroo/may/`, lần chép sau sẽ mất. Script báo lỗi nếu chỗ cần vá đã đổi.

## Con trỏ

macOS không có cách chính thức để đổi con trỏ cả máy. App dùng `CGSRegisterCursorWithImages`, cùng cách với Mousecape. Những điều đã đo trên macOS 26.6:

- `com.apple.coregraphics.ArrowS` mới là hình mũi tên thật, `Arrow` trỏ theo nó. Chỉ ghi `Arrow` thì hàm báo thành công mà không có gì đổi.
- `CoreCursorUnregisterAll` không trả lại mũi tên gốc. Phải tự lưu hình gốc trước khi thay (`con-tro-goc/` trong thư mục cài đặt).

App trả con trỏ gốc khi ẩn nhân vật và khi thoát. Một tiến trình gác nhỏ (`--canh`) lo việc này nếu app bị tắt ngang. Lỡ con trỏ vẫn lạ thì chạy lệnh dưới, hoặc đăng xuất rồi đăng nhập lại:

```
"/Applications/TarooCursor.app/Contents/MacOS/TarooCursor" --tra-con-tro
```

## Kiểm

`./scripts/chay-kiem.sh <thư mục tạm>` mở bản vừa dựng với thư mục cài đặt riêng, rồi `python3 scripts/kiem.py <thư mục tạm>` chạy 11 mục: bấm, nhấc, thả dù, đậu cửa sổ, thay và trả con trỏ, bong bóng, ẩn hiện. `python3 scripts/kiem-nhan-vat.py <thư mục tạm>` kiểm từng loại nhân vật và sân chơi, `scripts/kiem-con-tro.sh` kiểm việc trả con trỏ gốc.

Phím Space: app chỉ hỏi hệ thống phím Space có đang được nhấn không để nhân vật đáp lại, không đọc các phím khác và không lưu gì.

## Giấy phép

TarooCursor được phát hành theo [giấy phép MIT](LICENSE).
