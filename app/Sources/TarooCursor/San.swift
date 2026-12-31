import AppKit
import IOKit.ps
import WebKit

private func tam(_ muc: Int) -> NSPanel {
    let p = NSPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
    p.isOpaque = false; p.backgroundColor = .clear; p.hasShadow = false; p.hidesOnDeactivate = false; p.isReleasedWhenClosed = false
    p.level = NSWindow.Level(rawValue: NSWindow.Level.statusBar.rawValue + muc)
    p.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary, .ignoresCycle]
    p.isExcludedFromWindowsMenu = true; p.animationBehavior = .none
    return p
}
/// Ô bắt chuột: gần như trong suốt, đặt đúng chỗ người nhân vật hay bong bóng. Mọi cú bấm được đọc ở bộ nghe chung.
private final class OBat: NSView {
    var menuPhai: (() -> NSMenu)?
    override func acceptsFirstMouse(for e: NSEvent?) -> Bool { true }
    override func mouseDown(with e: NSEvent) {}
    override func menu(for e: NSEvent) -> NSMenu? { menuPhai?() }
    override func draw(_ r: NSRect) { NSColor(white: 0, alpha: 0.012).setFill(); r.fill() }
}

/// Lớp trong suốt phủ một màn hình. Không nhận chuột, nên mọi ứng dụng bên dưới dùng như thường.
final class San {
    let trang = Trang("san")
    private let cuaSo = tam(0)
    private var bat: [NSPanel] = []
    private var nghe: [Any] = [], nhip: Timer?
    private var man: NSScreen?, soPhim: UInt32 = 0, soChep = NSPasteboard.general.changeCount, dem = 0, dangGui = false, choGui: String?, loaiCu = "", nhan = false, khungCu = ""
    /// Ứng dụng phía trước đang mở toàn màn hình trên màn của nhân vật.
    private(set) var toanMan = false
    private let kho: Kho
    var khiDoiToanMan: (() -> Void)?, khiDap: ((String, String) -> Void)?, menuPhai: (() -> NSMenu)?, khiTrangThai: ((String) -> Void)?
    /// Khu chơi thử trong cửa sổ Cài đặt: khung trên màn hình và số cửa sổ. Con trỏ ở chỗ khác trong cửa sổ đó thì nhân vật coi như con trỏ nằm giữa khu này, để không che các thanh trượt.
    var khuChoi: (() -> KhuChoi?)?, khiAo: ((Bool) -> Void)?
    private(set) var ao = false { didSet { if ao != oldValue { khiAo?(ao); datBat(vungBat) } } }
    private var vungBat: [[Double]] = [], nhanTrongKhu = false, nhipPhim: Timer?, goLuc = Date.distantPast

    init(_ kho: Kho) {
        self.kho = kho; _ = lopThuong
        cuaSo.ignoresMouseEvents = true; cuaSo.contentView = trang
        trang.khiSanSang = { [weak self] in self?.apDung(); self?.vaoMan(batBuoc: true) }
        trang.khiBao = { [weak self] m in
            if m["t"] as? String == "vung" { self?.datBat(m["ds"] as? [[Double]] ?? []) }
            else if m["t"] as? String == "tt" { self?.khiTrangThai?(m["k"] as? String ?? "") }
            else if m["t"] as? String == "dap" { self?.khiDap?(m["ma"] as? String ?? "", m["kq"] as? String ?? "") }
        }
    }

    func apDung() {
        struct Nguon: Encodable { var id: String, hinh: String?, emoji: String?, dang: Bool? }
        struct Gui: Encodable { var nguon: Nguon, macDinh: [String: String], doMo: Double, batChuot: Bool, hieuUng: Bool, caiDat: CaiDatNhanVat }
        let n = kho.nv, r = kho.r
        trang.lam("San.caiDat(\(js(Gui(nguon: Nguon(id: n.id, hinh: n.hinh, emoji: n.emoji, dang: n.dang), macDinh: Dictionary(uniqueKeysWithValues: n.trangThai.compactMap { t in t.macDinh.map { (t.khoa, $0) } }), doMo: r.doMo, batChuot: kho.c.batChuot, hieuUng: kho.c.hieuUng, caiDat: r))))")
        if !nghe.isEmpty, dangNghe != canNghe { thoiNghe(); batDauNghe() }
        nhe = nil; xemPin()
        if !kho.c.dauCuaSo { khungCu = ""; trang.lam("San.cuaSo([])") }
    }
    /// thuong, yen (ngồi yên ở góc) hay an (ẩn hẳn, và ngừng nghe chuột).
    func dat(man m: String) {
        trang.lam("San.man(\(js(m)))")
        if m == "an" {
            thoiNghe(); datBat([])
            // Để nhân vật kịp biến mất trên hình rồi mới cất cửa sổ.
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in if let s = self, s.nghe.isEmpty { s.cuaSo.orderOut(nil) } }
        } else { cuaSo.orderFrontRegardless(); batDauNghe(); vaoMan(batBuoc: false) }
    }
    func dien(_ t: String) { trang.lam("San.dien(\(js(t)))") }
    func noi(ma: String, loi: String, dongTac: String) { trang.lam("San.noi(\(js(ma)),\(js(loi)),\(js(dongTac)))") }
    func goiLai() { vaoMan(batBuoc: true); let q = viTri(); trang.lam("San.goiLai(\(q.x),\(q.y))") }
    func doiApp() { trang.lam("San.viec('doiApp')") }

    // MARK: Màn hình và toạ độ

    /// Mép dưới của sân nằm ngay trên Dock, để nhân vật đứng trên Dock.
    private func khungSan(_ s: NSScreen) -> NSRect { var r = s.frame; let day = s.visibleFrame.minY; r.size.height -= day - r.minY; r.origin.y = day; return r }
    private func diem() -> NSPoint { let c = chuot, r = cuaSo.frame; return NSPoint(x: (c.x - r.minX).rounded(), y: (r.maxY - c.y).rounded()) }
    /// Vị trí con trỏ đưa cho nhân vật, đã tính khu chơi thử.
    @discardableResult private func viTri() -> NSPoint {
        let c = chuot; var a = false, q = diem()
        if let k = khuChoi?(), k.cuaSo.isVisible, k.cuaSo.frame.contains(c), !k.co(c), !nhanTrongKhu {
            let so = NSWindow.windowNumber(at: c, belowWindowWithWindowNumber: 0)
            if so == k.cuaSo.windowNumber || chuotGia != nil || bat.contains(where: { $0.windowNumber == so }) { a = true; q = NSPoint(x: (k.giua.x - cuaSo.frame.minX).rounded(), y: (cuaSo.frame.maxY - k.giua.y).rounded()) }
        }
        ao = a; return q
    }
    /// Nhân vật ở màn hình đang có con trỏ.
    @discardableResult private func vaoMan(batBuoc: Bool) -> Bool {
        let c = chuot
        guard let s = NSScreen.screens.first(where: { NSMouseInRect(c, $0.frame, false) }) ?? man ?? NSScreen.main else { return false }
        let r = khungSan(s), doiMan = s.frame != man?.frame; man = s
        if cuaSo.frame == r && !batBuoc { return false }
        cuaSo.setFrame(r, display: false); khungCu = ""
        if doiMan {
            // Ẩn một nhịp trong lúc chuyển, để không loé ở chỗ cũ.
            let q = diem(); trang.alphaValue = 0; docCuaSo()
            trang.lam("San.vao(\(q.x),\(q.y))"); DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) { [weak self] in self?.trang.alphaValue = 1 }
        }
        return doiMan
    }

    // MARK: Nghe chuột, cuộn, gõ, chép

    private struct Nghe: Equatable { var bam, cuon, phim, chep, keo: Bool }
    private var canNghe: Nghe { let c = kho.c; return Nghe(bam: c.ngheBam, cuon: c.ngheCuon, phim: c.nghePhim, chep: c.ngheChep, keo: c.ngheKeo) }
    private var dangNghe: Nghe?, daGuiBam = false, nhe: Bool?
    /// Chỉ đăng ký những tín hiệu đang bật. Cú bấm vào chính nhân vật tới qua ô bắt chuột của app (bộ nghe trong app), nên vẫn vuốt và nhấc được khi tắt theo cú bấm.
    private func batDauNghe() {
        guard nghe.isEmpty else { return }
        let n = canNghe; dangNghe = n
        let nut: NSEvent.EventTypeMask = [.leftMouseDown, .leftMouseUp, .rightMouseDown]
        var loai: NSEvent.EventTypeMask = [.mouseMoved, .leftMouseDragged, .rightMouseDragged]; if n.cuon { loai.insert(.scrollWheel) }
        var ngoai = loai; if n.bam || n.keo { ngoai.formUnion(nut) }; loai.formUnion(nut)
        if let g = NSEvent.addGlobalMonitorForEvents(matching: ngoai, handler: { [weak self] in self?.xu($0) }) { nghe.append(g) }
        if let l = NSEvent.addLocalMonitorForEvents(matching: loai, handler: { [weak self] in self?.xu($0); return $0 }) { nghe.append(l) }
        soPhim = CGEventSource.counterForEventType(.combinedSessionState, eventType: .keyDown); soChep = NSPasteboard.general.changeCount
        let t = Timer(timeInterval: 0.25, repeats: true) { [weak self] _ in self?.gioiNhip() }; t.tolerance = 0.05; RunLoop.main.add(t, forMode: .common); nhip = t
        guard n.phim else { return }
        let g = Timer(timeInterval: 0.035, repeats: true) { [weak self] _ in self?.xemPhim() }; g.tolerance = 0.01; RunLoop.main.add(g, forMode: .common); nhipPhim = g
    }
    private func thoiNghe() { nghe.forEach(NSEvent.removeMonitor); nghe = []; nhip?.invalidate(); nhip = nil; nhipPhim?.invalidate(); nhipPhim = nil; nhan = false; dangNghe = nil; nhipKeo?.invalidate(); nhipKeo = nil; thoiKeo() }

    var soCuaSo: Int { cuaSo.windowNumber }
    /// Lúc kiểm: bỏ qua chuột và cửa sổ thật.
    var khoa = false
    /// Lúc kiểm: con trỏ giả, theo toạ độ màn hình.
    var chuotGia: NSPoint? { didSet { vaoMan(batBuoc: false); let q = viTri(); choGui = "San.chuot('di',\(q.x),\(q.y))"; guiDi() } }
    /// Lúc kiểm: lướt con trỏ giả qua lại đều đặn, đi đúng đường của chuột thật.
    func luotThu(_ giay: Double, giu: Bool) {
        let r = cuaSo.frame, t0 = Date(), cu = chuotGia; nhan = giu
        let t = Timer(timeInterval: 1 / 120, repeats: true) { [weak self] t in
            let g = Date().timeIntervalSince(t0); guard let s = self, g < giay else { t.invalidate(); self?.nhan = false; self?.chuotGia = cu; return }
            let k = abs((g * 0.45).truncatingRemainder(dividingBy: 2) - 1); if giu { s.xemKeo() }
            s.chuotGia = NSPoint(x: r.minX + 300 + (r.width - 600) * k, y: r.minY + r.height * 0.5)
        }; RunLoop.main.add(t, forMode: .common)
    }
    private var chuot: NSPoint { chuotGia ?? NSEvent.mouseLocation }
    private func xu(_ e: NSEvent) {
        if khoa { return }
        switch e.type {
        case .leftMouseDown, .leftMouseUp, .rightMouseDown:
            let q = viTri(), phai = e.type == .rightMouseDown; if ao { return }
            if !phai { if e.type == .leftMouseDown { batDauNhan() } else { thoiKeo() } }
            nhan = e.type == .leftMouseDown; nhanTrongKhu = nhan && khuChoi?()?.co(NSEvent.mouseLocation) == true
            // Tắt theo cú bấm thì chỉ còn nhận cú bấm trúng nhân vật hay bong bóng.
            if e.type != .leftMouseUp { daGuiBam = kho.c.ngheBam || oBat.contains { $0.contains(chuot) } }; guard daGuiBam else { return }
            choGui = nil; trang.lam("San.chuot('\(e.type == .leftMouseUp ? "nha" : "nhan")',\(q.x),\(q.y),\(phai ? 2 : 0))")
        case .scrollWheel:
            let d = e.hasPreciseScrollingDeltas ? e.scrollingDeltaY : e.scrollingDeltaY * 12
            viTri(); if d != 0, !ao { trang.lam("San.cuon(\((-d).rounded()))") }
        default:
            vaoMan(batBuoc: false); if e.type == .leftMouseDragged { xemKeo() }
            let q = viTri(); choGui = "San.chuot('di',\(q.x),\(q.y))"; guiDi()
        }
    }
    // MARK: Tay đang kéo gì

    private lazy var lopThuong = cuaSo.level
    private var keo: String?, soKeo = 0, troNhan = "", nhanO = NSPoint.zero, cuaSoNhan: (so: Int, o: CGRect)?, xemLuc = Date.distantPast, nhipKeo: Timer?, docLuc = Date.distantPast, oCuoi = NSPoint.zero
    private static func oCuaSo(_ so: Int) -> CGRect? { ((CGWindowListCopyWindowInfo([.optionIncludingWindow], CGWindowID(so)) as? [[String: Any]])?.first?[kCGWindowBounds as String] as? NSDictionary).flatMap { CGRect(dictionaryRepresentation: $0) } }
    private func batDauNhan() {
        guard kho.c.ngheKeo else { return }
        keo = nil; soKeo = NSPasteboard(name: .drag).changeCount; troNhan = ConTro.loai(); nhanO = NSEvent.mouseLocation; if troNhan != loaiCu { loaiCu = troNhan; trang.lam("San.conTro('\(troNhan)')") }
        let so = NSWindow.windowNumber(at: nhanO, belowWindowWithWindowNumber: 0); cuaSoNhan = bat.contains { $0.windowNumber == so } ? nil : Self.oCuaSo(so).map { (so, $0) }
        // Lúc kéo thả giữa các app, không phải app nào cũng để lọt sự kiện chuột ra ngoài, nên tự hỏi vị trí 120 lần mỗi giây tới khi thả.
        oCuoi = nhanO; nhipKeo?.invalidate(); let t = Timer(timeInterval: 1 / 120, repeats: true) { [weak self] _ in self?.theoTay() }; RunLoop.main.add(t, forMode: .common); nhipKeo = t
    }
    private func theoTay() {
        guard NSEvent.pressedMouseButtons & 1 == 1, !nghe.isEmpty else {
            nhipKeo?.invalidate(); nhipKeo = nil
            if keo != nil { let q = viTri(); trang.lam("San.chuot('di',\(q.x),\(q.y))"); if nhan { nhan = false; if daGuiBam { trang.lam("San.chuot('nha',\(q.x),\(q.y),0)") } }; thoiKeo() }
            return
        }
        let c = NSEvent.mouseLocation; guard c != oCuoi else { return }
        oCuoi = c; vaoMan(batBuoc: false); xemKeo(); let q = viTri(); choGui = "San.chuot('di',\(q.x),\(q.y))"; guiDi()
    }
    /// Biết đang kéo tệp nhờ khay kéo thả vừa đổi; chỉ xem loại của món đồ, không đọc tên hay nội dung.
    private func xemKeo() {
        guard kho.c.ngheKeo else { return }
        let khay = NSPasteboard(name: .drag)
        if khay.changeCount != soKeo {
            soKeo = khay.changeCount; let l = Set((khay.types ?? []).map(\.rawValue)), co = { (d: [String]) in l.contains { t in d.contains { t.localizedCaseInsensitiveContains($0) } } }
            batKeo(co(["file-url", "filenames", "file-promise", "filepromise"]) ? "tep" : co(["png", "tiff", "jpeg", "image"]) ? "anh" : co(["public.url", "NSURL"]) ? "lienKet" : co(["text", "string"]) ? "chu" : "tep"); return
        }
        guard keo == nil, hypot(NSEvent.mouseLocation.x - nhanO.x, NSEvent.mouseLocation.y - nhanO.y) > 6 else { return }
        if troNhan == "text" { batKeo("boi"); return }
        guard Date().timeIntervalSince(xemLuc) > 0.06, let c = cuaSoNhan, let o = Self.oCuaSo(c.so) else { return }
        xemLuc = Date(); if o.size != c.o.size { batKeo("coGian") } else if o.origin != c.o.origin { batKeo("cuaSo") }
    }
    /// Đã nhận ra món gì thì giữ tới lúc thả, không đổi giữa chừng.
    private func batKeo(_ k: String) { if let c = keo, !("boi cuaSo coGian".contains(c) && !["boi", "cuaSo", "coGian"].contains(k)) { return }; keo = k; trang.lam("San.keo('\(k)')")
        // Món đồ đang kéo được hệ thống vẽ ở lớp rất cao; lên trên nó để tay nhân vật đè được lên góc.
        if !["boi", "cuaSo", "coGian"].contains(k) { cuaSo.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.draggingWindow)) + 1) }
    }
    private func thoiKeo() { if keo != nil { keo = nil; cuaSo.level = lopThuong; trang.lam("San.keo(null)") } }
    /// Sân chơi trong màn Cài đặt tự báo khi bạn kéo đồ trong đó.
    func keoTrongSan(_ k: String?) { if let k { batKeo(k) } else { thoiKeo() } }

    /// Chuột đi nhanh thì chỉ gửi vị trí mới nhất, không dồn hàng.
    private func guiDi() {
        guard !dangGui, let s = choGui else { return }
        choGui = nil; dangGui = true
        trang.evaluateJavaScript(s) { [weak self] _, _ in self?.dangGui = false; self?.guiDi() }
        // Lúc kéo cửa sổ thì cập nhật mép cửa sổ nhanh hơn, nhưng không hỏi theo từng nấc chuột.
        if nhan, keo == nil || keo == "cuaSo" || keo == "coGian", Date().timeIntervalSince(docLuc) > 0.05 { docLuc = Date(); docCuaSo() }
    }
    /// Đang chạy pin, hay máy đang ở chế độ nguồn điện thấp, thì vẽ thưa hơn nếu người dùng bật mục này.
    func xemPin() {
        let pin = kho.c.nhePin && (ProcessInfo.processInfo.isLowPowerModeEnabled || (IOPSGetProvidingPowerSourceType(nil)?.takeUnretainedValue() as String?) == kIOPSBatteryPowerValue)
        if pin != nhe { nhe = pin; trang.lam("San.nhe(\(pin))") }
    }
    /// Hỏi hệ thống hai điều: đã gõ bao nhiêu lần, và lúc này phím cách có đang nhấn không. Các phím khác không biết là phím nào.
    private func xemPhim() {
        let p = CGEventSource.counterForEventType(.combinedSessionState, eventType: .keyDown)
        guard p != soPhim, !khoa else { return }
        soPhim = p
        if CGEventSource.keyState(.combinedSessionState, key: 49) { trang.lam("San.space()") }
        else if Date().timeIntervalSince(goLuc) > 0.2 { goLuc = Date(); trang.lam("San.go()") }
    }
    private func gioiNhip() {
        if khoa { return }
        dem += 1; vaoMan(batBuoc: false)
        // Chỉ hỏi hệ thống đã có bao nhiêu lần chép, không đọc nội dung.
        if kho.c.ngheChep { let k = NSPasteboard.general.changeCount; if k != soChep { soChep = k; trang.lam("San.viec('chep')") } }
        let l = ConTro.loai(); if l != loaiCu { loaiCu = l; trang.lam("San.conTro('\(l)')") }
        if dem % 2 == 0 { docCuaSo() }
    }

    // MARK: Cửa sổ thật

    /// Chỉ đọc vị trí và cỡ của các cửa sổ. Tên cửa sổ và nội dung không đụng tới.
    func docCuaSo() {
        guard kho.c.dauCuaSo || kho.c.anToanManHinh else { if toanMan { toanMan = false; khiDoiToanMan?() }; return }
        guard !khoa, let s = man, let ds = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] else { return }
        let cao0 = NSScreen.screens.first?.frame.maxY ?? 0, r = cuaSo.frame, toi = ProcessInfo.processInfo.processIdentifier, day = cao0 - r.maxY
        var ra: [[Int]] = [], phu = false
        for w in ds {
            guard w[kCGWindowLayer as String] as? Int == 0, let b = w[kCGWindowBounds as String] as? NSDictionary, let o = CGRect(dictionaryRepresentation: b), o.width > 120, o.height > 60, (w[kCGWindowAlpha as String] as? Double ?? 1) > 0.1 else { continue }
            let x = o.minX - r.minX, y = o.minY - day
            guard x < r.width, x + o.width > 0, y < r.height, y + o.height > 0 else { continue }
            if o.width >= s.frame.width && o.height >= s.frame.height && (w[kCGWindowOwnerPID as String] as? Int32) != toi { phu = true }
            ra.append([w[kCGWindowNumber as String] as? Int ?? 0, Int(x), Int(y), Int(o.width), Int(o.height)])
        }
        if phu != toanMan { toanMan = phu; khiDoiToanMan?() }
        guard kho.c.dauCuaSo else { return }
        let chu = js(Array(ra.prefix(30))); if chu != khungCu { khungCu = chu; trang.lam("San.cuaSo(\(chu))") }
    }

    // MARK: Ô bắt chuột

    private func datBat(_ vung: [[Double]]) {
        vungBat = vung; let ds = ao ? [] : vung
        while bat.count < ds.count { let p = tam(1), o = OBat(); o.menuPhai = { [weak self] in self?.menuPhai?() ?? NSMenu() }; p.contentView = o; p.ignoresMouseEvents = false; p.acceptsMouseMovedEvents = true; bat.append(p) }
        for (i, p) in bat.enumerated() {
            guard i < ds.count, ds[i].count == 4, !nghe.isEmpty else { p.orderOut(nil); continue }
            let q = ds[i], r = cuaSo.frame
            p.setFrame(NSRect(x: r.minX + q[0], y: r.maxY - q[1] - q[3], width: q[2], height: q[3]), display: true); if !p.isVisible { p.orderFrontRegardless() }
        }
    }
    /// Để kiểm thử.
    var moTaNghe: String { "\(dangNghe.map { "bam \($0.bam) cuon \($0.cuon) phim \($0.phim) chep \($0.chep) keo \($0.keo)" } ?? "khong") dongHoPhim \(nhipPhim != nil) nhe \(nhe ?? false)" }
    var oBat: [NSRect] { bat.filter(\.isVisible).map(\.frame) }
    var khung: NSRect { cuaSo.frame }
}
