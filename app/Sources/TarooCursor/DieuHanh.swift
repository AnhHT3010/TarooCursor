import AppKit
import Carbon.HIToolbox
import ServiceManagement

/// Điều hành app: thanh menu, phím tắt, con trỏ, lúc nào nhân vật hiện hay ẩn, lời nhắc.
final class DieuHanh: NSObject, NSApplicationDelegate, NSMenuDelegate, NSWindowDelegate {
    let kho = Kho()
    private(set) lazy var san = San(kho)
    private var muc: NSStatusItem!, manCaiDat: ManCaiDat?, phim: EventHotKeyRef?, dongHo: Timer?, gac: Process?, giu: NSObjectProtocol?
    private var hinhConTro: BoHinh?, khoaConTro = "", manCu = "", tamAnToi: Date?, tinHieu: [DispatchSourceSignal] = []
    private var moc: [UUID: Date] = [:], dangNoi: UUID?

    func applicationDidFinishLaunching(_ n: Notification) {
        // Mở lần hai thì nhường cho bản đang chạy.
        if let id = Bundle.main.bundleIdentifier, let cu = NSRunningApplication.runningApplications(withBundleIdentifier: id).first(where: { $0 != .current && $0.activationPolicy != .prohibited }) { cu.activate(); NSApp.terminate(nil); return }
        ConTro.tra() // Lần trước tắt ngang mà con trỏ chưa về.
        ConTro.nhoGoc(); thaGac()
        giu = ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep, reason: "Nhân vật đang chuyển động trên màn hình")
        for s in [SIGTERM, SIGINT, SIGHUP] { signal(s, SIG_IGN); let q = DispatchSource.makeSignalSource(signal: s, queue: .main); q.setEventHandler { NSApp.terminate(nil) }; q.resume(); tinHieu.append(q) }

        NSApp.mainMenu = menuChinh()
        muc = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength); muc.button?.image = Self.hinhMenu; muc.button?.setAccessibilityLabel("TarooCursor")
        let m = NSMenu(); m.delegate = self; muc.menu = m

        kho.khiDoi = { [weak self] in self?.apDung(); self?.manCaiDat?.gui() }
        san.khuChoi = { [weak self] in self?.manCaiDat?.khuChoi }
        san.khiAo = { [weak self] a in self?.manCaiDat?.trang.lam("CaiDat.ao(\(a))") }
        san.khiTrangThai = { [weak self] k in self?.manCaiDat?.trang.lam("CaiDat.trangThai(\(js(k)))") }
        san.khiDoiToanMan = { [weak self] in self?.xetMan() }
        san.khiDap = { [weak self] ma, kq in self?.dap(ma, kq) }
        san.menuPhai = { [weak self] in let m = NSMenu(); self?.menuNeedsUpdate(m); return m }
        let ws = NSWorkspace.shared.notificationCenter
        ws.addObserver(forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main) { [weak self] _ in self?.san.docCuaSo(); self?.xetMan(); self?.san.doiApp() }
        ws.addObserver(forName: NSWorkspace.activeSpaceDidChangeNotification, object: nil, queue: .main) { [weak self] _ in self?.san.docCuaSo() }
        for t in [NSWorkspace.didWakeNotification, NSWorkspace.screensDidWakeNotification, NSWorkspace.sessionDidBecomeActiveNotification] { ws.addObserver(forName: t, object: nil, queue: .main) { [weak self] _ in self?.soatConTro() } }
        NotificationCenter.default.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { [weak self] _ in DispatchQueue.main.asyncAfter(deadline: .now() + 1) { self?.soatConTro() } }
        let d = Timer(timeInterval: 10, repeats: true) { [weak self] _ in self?.moiMuoiGiay() }; d.tolerance = 2; RunLoop.main.add(d, forMode: .common); dongHo = d

        apDung()
        if !kho.c.daMo { kho.c.daMo = true; moCaiDat() } else if thamSo.contains("--cai-dat") { moCaiDat() }
        KiemThu.chay(self)
    }
    func applicationWillTerminate(_ n: Notification) { kho.luu(); ConTro.tra(); Thread.sleep(forTimeInterval: 0.15) }
    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows: Bool) -> Bool { moCaiDat(); return true }
    func applicationSupportsSecureRestorableState(_ app: NSApplication) -> Bool { true }

    private func thaGac() {
        let p = Process(); p.executableURL = Bundle.main.executableURL; p.arguments = ["--canh", "\(ProcessInfo.processInfo.processIdentifier)"]; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
        try? p.run(); gac = p
    }

    // MARK: Áp dụng lựa chọn

    func apDung() { san.apDung(); xetMan(); datPhim() }

    /// Nhân vật nên hiện, ngồi yên hay ẩn lúc này.
    private var man: String {
        guard kho.c.bat, tamAnToi == nil else { return "an" }
        if kho.c.anToanManHinh && san.toanMan { return "an" }
        let id = NSWorkspace.shared.frontmostApplication?.bundleIdentifier
        return kho.c.luat.first { $0.id == id }?.man ?? "thuong"
    }
    func xetMan() { let m = man; if m != manCu { manCu = m; san.dat(man: m); manCaiDat?.gui() }; datConTro() }
    var dangHien: Bool { manCu != "an" }

    /// Ẩn nhân vật thì trả luôn con trỏ thật.
    private func datConTro() {
        let r = kho.r, k = kho.conTro.first { $0.id == r.conTro }
        guard manCu != "an", kho.c.thayConTro, let k else { if hinhConTro != nil { ConTro.tra(); hinhConTro = nil; khoaConTro = "" }; return }
        let khoa = "\(k.id)|\(r.coConTro)|\(r.xoayConTro)|\(r.dayVien)|\(r.moConTro)|\(r.toConTro)|\(r.vienConTro)|\(r.caBanTay)|\(r.nhan)|\(r.coNhan)"
        guard khoa != khoaConTro else { return }
        let b = ConTro.ve(k, r)
        if ConTro.thay(b, caBanTay: r.caBanTay) { hinhConTro = b; khoaConTro = khoa } else { NSLog("TarooCursor: không thay được con trỏ, giữ con trỏ của máy") }
    }
    private func soatConTro() { if let b = hinhConTro, !ConTro.conDung(b) { ConTro.thay(b, caBanTay: kho.r.caBanTay) } }

    func tamAn(phut: Int) { tamAnToi = Date().addingTimeInterval(Double(phut) * 60); xetMan() }
    func hienLai() { tamAnToi = nil; if !kho.c.bat { kho.c.bat = true } else { xetMan() } }
    func batTat() { if tamAnToi != nil { hienLai() } else { kho.c.bat.toggle() } }

    // MARK: Lời nhắc

    private func moiMuoiGiay() {
        if let t = tamAnToi, t <= Date() { tamAnToi = nil; xetMan() }
        soatConTro(); san.xemPin()
        let vang = CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: CGEventType(rawValue: ~0)!), gio = Date()
        for l in kho.c.nhac {
            guard kho.c.batNhac, l.bat else { moc[l.id] = nil; continue }
            // Rời máy trên năm phút coi như đã nghỉ: đếm lại từ đầu.
            if moc[l.id] == nil || vang > 300 { moc[l.id] = gio; continue }
            if dangNoi == nil, manCu == "thuong" || manCu == "yen", vang < 60, gio.timeIntervalSince(moc[l.id]!) >= Double(l.phut) * 60 { nhac(l); return }
        }
    }
    func nhac(_ l: LoiNhac) { dangNoi = l.id; moc[l.id] = Date(); san.noi(ma: l.id.uuidString, loi: l.loi, dongTac: l.dongTac) }
    private func dap(_ ma: String, _ kq: String) {
        guard let id = UUID(uuidString: ma) else { return }
        if dangNoi == id { dangNoi = nil }
        // Để sau: nhắc lại sau năm phút.
        if kq == "xong" { san.dien("vui") } else if let l = kho.c.nhac.first(where: { $0.id == id }) { moc[id] = Date().addingTimeInterval(-Double(max(0, l.phut - 5)) * 60) }
    }

    // MARK: Phím tắt ⌃⌥T

    private func datPhim() {
        if kho.c.phimTat, phim == nil {
            var kieu = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
            if !Self.daNghePhim { Self.daNghePhim = true; InstallEventHandler(GetApplicationEventTarget(), { _, _, _ in DispatchQueue.main.async { dieuHanh.batTat() }; return noErr }, 1, &kieu, nil, nil) }
            RegisterEventHotKey(UInt32(kVK_ANSI_T), UInt32(controlKey | optionKey), EventHotKeyID(signature: 0x42545254, id: 1), GetApplicationEventTarget(), 0, &phim)
        } else if !kho.c.phimTat, let p = phim { UnregisterEventHotKey(p); phim = nil }
    }
    private static var daNghePhim = false

    // MARK: Menu

    /// Mũi tên có hai tai, cùng hình với logo.
    private static let hinhMenu: NSImage = {
        let i = NSImage(contentsOf: Bundle.main.resourceURL!.appendingPathComponent("menu.png")) ?? NSImage(); i.size = NSSize(width: 18, height: 18); i.isTemplate = true; return i
    }()
    func menuNeedsUpdate(_ m: NSMenu) {
        m.removeAllItems(); let ten = kho.nv.ten, hien = kho.c.bat && tamAnToi == nil
        @discardableResult func them(_ t: String, _ s: Selector, phim: String = "", the: Any? = nil, dau: Bool = false, vao: NSMenu? = nil) -> NSMenuItem { let i = NSMenuItem(title: t, action: s, keyEquivalent: phim); i.target = self; i.representedObject = the; i.state = dau ? .on : .off; (vao ?? m).addItem(i); return i }
        let b = them(hien ? "Ẩn \(ten)" : "Hiện \(ten)", #selector(chonBatTat)); if kho.c.phimTat { b.keyEquivalent = "t"; b.keyEquivalentModifierMask = [.control, .option] }
        if hien {
            them("Ẩn trong 30 phút", #selector(chonTamAn))
            them("Gọi \(ten) lại đây", #selector(chonGoi))
            m.addItem(.separator())
            them("Chạy theo chuột", #selector(chonCheDo), the: "theo", dau: kho.r.cheDo == "theo"); them("Tự đi chơi", #selector(chonCheDo), the: "choi", dau: kho.r.cheDo == "choi")
            do {
                let ds = kho.nv.dongTac
                let con = NSMenu(), i = NSMenuItem(title: "Cho \(ten) diễn", action: nil, keyEquivalent: ""); var nhom = ""
                for d in ds { if d.nhom != nhom { nhom = d.nhom; con.addItem(.sectionHeader(title: nhom)) }; them(d.ten, #selector(chonDien), the: d.khoa, vao: con) }
                i.submenu = con; m.addItem(i)
            }
        }
        let tn = NSMenu(), iTN = NSMenuItem(title: "Tính năng", action: nil, keyEquivalent: "")
        for (i, t) in TINH_NANG.enumerated() { if i == 3 { tn.addItem(.separator()) }; them(t.ten, #selector(chonTinhNang), the: i, dau: kho.c[keyPath: t.khoa], vao: tn) }
        iTN.submenu = tn; m.addItem(.separator()); m.addItem(iTN)
        them("Cài đặt…", #selector(moCaiDat), phim: ",")
        them("Giới thiệu TarooCursor", #selector(moGioiThieu))
        them("Thoát TarooCursor", #selector(thoat), phim: "q")
    }
    @objc private func chonBatTat() { batTat() }
    @objc private func chonTamAn() { tamAn(phut: 30) }
    @objc private func chonGoi() { san.goiLai() }
    @objc private func chonCheDo(_ i: NSMenuItem) { kho.r.cheDo = i.representedObject as? String ?? "theo" }
    @objc private func chonDien(_ i: NSMenuItem) { san.dien(i.representedObject as? String ?? "") }
    @objc private func chonTinhNang(_ i: NSMenuItem) { if let k = i.representedObject as? Int { kho.c[keyPath: TINH_NANG[k].khoa].toggle() } }
    @objc private func thoat() { NSApp.terminate(nil) }

    private func menuChinh() -> NSMenu {
        let m = NSMenu()
        func nhom(_ t: String, _ ds: [(String, Selector?, String)]) { let i = NSMenuItem(), c = NSMenu(title: t); for d in ds { c.addItem(d.1 == nil ? .separator() : NSMenuItem(title: d.0, action: d.1, keyEquivalent: d.2)) }; i.submenu = c; m.addItem(i) }
        nhom("TarooCursor", [("Giới thiệu TarooCursor", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""), ("", nil, ""), ("Ẩn cửa sổ", #selector(NSApplication.hide(_:)), "h"), ("Thoát TarooCursor", #selector(NSApplication.terminate(_:)), "q")])
        nhom("Sửa", [("Hoàn tác", Selector(("undo:")), "z"), ("", nil, ""), ("Cắt", #selector(NSText.cut(_:)), "x"), ("Sao chép", #selector(NSText.copy(_:)), "c"), ("Dán", #selector(NSText.paste(_:)), "v"), ("Chọn tất cả", #selector(NSText.selectAll(_:)), "a")])
        nhom("Cửa sổ", [("Đóng", #selector(NSWindow.performClose(_:)), "w"), ("Thu nhỏ", #selector(NSWindow.performMiniaturize(_:)), "m")])
        return m
    }

    // MARK: Cửa sổ Cài đặt

    @objc func moCaiDat() {
        let m = manCaiDat ?? ManCaiDat(kho, self); manCaiDat = m
        if KiemThu.dang { m.cuaSo.orderBack(nil); return } // Lúc kiểm thì không cướp tiêu điểm.
        NSApp.setActivationPolicy(.regular); m.cuaSo.makeKeyAndOrderFront(nil); NSApp.activate()
    }
    @objc private func moGioiThieu() {
        moCaiDat()
        manCaiDat?.trang.lam("CaiDat.muc('gioiThieu')")
    }
    var cuaSoCaiDat: ManCaiDat? { manCaiDat }
    func windowWillClose(_ n: Notification) { manCaiDat = nil; kho.luu(); DispatchQueue.main.async { NSApp.setActivationPolicy(.accessory) } }

    var moCungMay: Bool {
        get { SMAppService.mainApp.status == .enabled }
        set { do { if newValue { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() } } catch { NSLog("TarooCursor: mở cùng máy: %@", "\(error)") } }
    }
}
