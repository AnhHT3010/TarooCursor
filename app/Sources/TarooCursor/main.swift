import AppKit

let thamSo = CommandLine.arguments
if thamSo.contains("--xem-con-tro") { // Để kiểm: in dấu của các hình con trỏ đang dùng.
    for t in ConTro.muiTen + ConTro.banTay { if let b = ConTro.doc(t) { print(t, Int(b.co.width), Int(b.co.height), Int(b.diem.x), Int(b.diem.y), b.anh.count, terminator: "; ") } }; exit(0)
}
if thamSo.contains("--tra-con-tro") {
    // Dùng tay khi cần: trả con trỏ gốc của macOS.
    let duoc = ConTro.tra(); Thread.sleep(forTimeInterval: 0.2); print(duoc ? "Đã trả con trỏ gốc." : "Chưa trả được. Đăng xuất rồi đăng nhập lại là con trỏ về như cũ."); exit(duoc ? 0 : 1)
}
if let i = thamSo.firstIndex(of: "--canh"), i + 1 < thamSo.count, let pid = Int32(thamSo[i + 1]) {
    // Người gác: chờ app tắt. Nếu app bị treo hay bị tắt ngang, con trỏ vẫn được trả lại.
    signal(SIGTERM, SIG_IGN); signal(SIGINT, SIG_IGN); ConTro.nhoGoc()
    let s = DispatchSource.makeProcessSource(identifier: pid, eventMask: .exit, queue: .main)
    s.setEventHandler { ConTro.tra(); Thread.sleep(forTimeInterval: 0.3); exit(0) }
    s.resume(); if kill(pid, 0) != 0 { ConTro.tra(); exit(0) }
    dispatchMain()
}
let app = NSApplication.shared, dieuHanh = DieuHanh()
app.delegate = dieuHanh
app.setActivationPolicy(.accessory)
app.run()
