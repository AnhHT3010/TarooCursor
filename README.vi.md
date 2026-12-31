# TarooCursor

[English](README.md)

![Sáu con ở năm góc nhìn](tai-nguyen/gioi-thieu/nhan-vat.webp)

App macOS cho một nhân vật sống trên màn hình: thay con trỏ chuột, chạy theo bạn, đậu lên cửa sổ, nhắc bạn uống nước. Có Taroo, sáu con vẽ tay, và nhân vật bạn tự thêm từ ảnh hay emoji.

Chạy từ macOS 14. Không xin quyền nào, không gửi gì ra mạng.

## Cài

```
pnpm install
./scripts/dong-goi.sh --cai   # dựng, cài vào /Applications, mở lên
./scripts/dong-goi.sh         # chỉ dựng, app nằm ở ra/
```

Gỡ: thoát app rồi xoá `/Applications/TarooCursor.app` và `~/Library/Application Support/TarooCursor`.

App ký tạm (ad-hoc) nên chỉ hợp để dùng trên máy đã dựng nó. Muốn gửi cho người khác thì ký bằng chứng chỉ Developer ID (`KY="Developer ID Application: ..." ./scripts/dong-goi.sh`) và công chứng với Apple. App dùng API riêng của macOS nên không lên App Store được.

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
