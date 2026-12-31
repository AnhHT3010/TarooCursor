import AppKit
import UniformTypeIdentifiers
import Vision
import WebKit

/// Dải trên cùng để kéo cửa sổ, vì trang web chiếm trọn cửa sổ.
private final class DaiKeo: NSView {
    override func mouseDown(with e: NSEvent) { if e.clickCount == 2 { window?.performZoom(nil) } else { window?.performDrag(with: e) } }
}

/// Khu chơi thử, theo toạ độ màn hình: khung, các bảng nổi nằm trên nó, và chỗ nhân vật đứng khi con trỏ đang ở ngoài.
struct KhuChoi { var khung: NSRect, tru: [NSRect], giua: NSPoint, cuaSo: NSWindow; func co(_ p: NSPoint) -> Bool { khung.contains(p) && !tru.contains { $0.contains(p) } } }

/// Cửa sổ Cài đặt. Giao diện nằm ở web/cai-dat.*; ở đây chỉ đưa dữ liệu qua lại và làm những việc cần tới hệ thống.
final class ManCaiDat {
    private struct ThongTin: Encodable {
        let phienBan = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        let banDung = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
        let macOSToiThieu = Bundle.main.object(forInfoDictionaryKey: "LSMinimumSystemVersion") as? String ?? ""
        let banQuyen = Bundle.main.object(forInfoDictionaryKey: "NSHumanReadableCopyright") as? String ?? ""
        let giayPhep = Bundle.main.url(forResource: "LICENSE", withExtension: nil)
            .flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
    }
    private static let thongTin = ThongTin()

    let trang = Trang("cai-dat"), cuaSo: NSWindow
    private let kho: Kho, dh: DieuHanh
    private var khung: NSRect?, tru: [NSRect] = [], giua: NSPoint?, tuTrang = false

    init(_ kho: Kho, _ dh: DieuHanh) {
        self.kho = kho; self.dh = dh
        // Sân chơi mô phỏng một màn hình thật ở đúng tỉ lệ 1:1, nên cửa sổ mở gần hết màn.
        let man = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1440, height: 900), co = NSSize(width: max(1040, min(1720, man.width - 60)), height: max(680, min(1060, man.height - 40)))
        let w = NSWindow(contentRect: NSRect(origin: .zero, size: co), styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        w.title = "TarooCursor"; w.titleVisibility = .hidden; w.titlebarAppearsTransparent = true; w.isReleasedWhenClosed = false; w.contentMinSize = NSSize(width: 1040, height: 680); w.delegate = dh
        w.appearance = NSAppearance(named: .aqua); w.backgroundColor = NSColor(hex: "#f5f6f8")
        let v = NSView(frame: NSRect(origin: .zero, size: co)); trang.frame = v.bounds; trang.autoresizingMask = [.width, .height]; v.addSubview(trang)
        let k = DaiKeo(frame: NSRect(x: 0, y: v.bounds.maxY - 28, width: v.bounds.width, height: 28)); k.autoresizingMask = [.width, .minYMargin]; v.addSubview(k)
        w.contentView = v; cuaSo = w; w.center(); if !KiemThu.dang { w.setFrameAutosaveName("cai-dat-2") }
        trang.khiSanSang = { [weak self] in self?.gui() }
        trang.khiBao = { [weak self] m in self?.nhan(m) }
    }

    var khuChoi: KhuChoi? {
        guard let k = khung else { return nil }
        let man = { (r: NSRect) in self.cuaSo.convertToScreen(NSRect(x: r.minX, y: self.trang.bounds.height - r.maxY, width: r.width, height: r.height)) }
        let g = giua ?? NSPoint(x: k.midX, y: k.midY), q = man(NSRect(x: g.x, y: g.y, width: 0, height: 0))
        return KhuChoi(khung: man(k), tru: tru.map(man), giua: NSPoint(x: q.minX, y: q.minY), cuaSo: cuaSo)
    }

    func gui() {
        if tuTrang { return } // Chính trang vừa đổi, nó đã có số mới.
        struct Gui: Encodable { var c: CaiDat, nhanVat: [NhanVat], conTro: [KieuConTro], hien: Bool, moCungMay: Bool, thongTin: ThongTin, hinhApp: [String: String] }
        var hinh: [String: String] = [:]
        for l in kho.c.luat { if let u = NSWorkspace.shared.urlForApplication(withBundleIdentifier: l.id), let d = Self.png(NSWorkspace.shared.icon(forFile: u.path), 64) { hinh[l.id] = "data:image/png;base64," + d.base64EncodedString() } }
        trang.lam("CaiDat.nhan(\(js(Gui(c: kho.c, nhanVat: kho.nhanVat, conTro: kho.conTro, hien: dh.dangHien, moCungMay: dh.moCungMay, thongTin: Self.thongTin, hinhApp: hinh))))")
    }

    private func nhan(_ m: [String: Any]) {
        switch m["t"] as? String {
        case "luu":
            guard let s = m["c"] as? String, let c = try? JSONDecoder().decode(CaiDat.self, from: Data(s.utf8)) else { NSLog("TarooCursor: màn Cài đặt gửi dữ liệu hỏng"); return }
            let hien = dh.dangHien; tuTrang = true; kho.c = kho.chuan(c); tuTrang = false
            if hien != dh.dangHien { gui() }
        case "khu":
            let o = { (d: [Double]) in d.count == 4 ? NSRect(x: d[0], y: d[1], width: d[2], height: d[3]) : nil }
            khung = (m["k"] as? [Double]).flatMap(o); tru = (m["tru"] as? [[Double]] ?? []).compactMap(o); giua = (m["g"] as? [Double]).flatMap { $0.count == 2 ? NSPoint(x: $0[0], y: $0[1]) : nil }
        case "thu": if let k = m["k"] as? String { dh.san.trang.lam("San.thu(\(js(k)))") }
        case "keo": dh.san.keoTrongSan(m["k"] as? String)
        case "dien": dh.san.dien(m["ten"] as? String ?? "")
        case "hien": dh.hienLai()
        case "nhac": if let l = kho.c.nhac.first(where: { $0.id.uuidString == m["id"] as? String }) { dh.nhac(l) }
        case "mac-dinh": kho.macDinhNhanVat()
        case "mo-cung-may": dh.moCungMay = m["bat"] as? Bool ?? false; gui()
        case "them-app": themApp()
        case "them-anh": themAnh()
        case "ban-phat-hanh":
            if let u = URL(string: "https://github.com/AnhHT3010/TarooCursor/releases") { NSWorkspace.shared.open(u) }
        case "xoa-rieng": xoaRieng(m["id"] as? String ?? "")
        case "tai-lai": DispatchQueue.main.async { [weak self] in self?.gui() }
        case "thoat": NSApp.terminate(nil)
        default: break
        }
    }

    private func themApp() {
        let o = NSOpenPanel(); o.allowedContentTypes = [.application]; o.allowsMultipleSelection = true; o.directoryURL = URL(fileURLWithPath: "/Applications"); o.prompt = "Chọn"
        o.beginSheetModal(for: cuaSo) { [weak self] kq in
            guard kq == .OK, let kho = self?.kho else { return }
            for u in o.urls { if let id = Bundle(url: u)?.bundleIdentifier, !kho.c.luat.contains(where: { $0.id == id }) { kho.c.luat.append(LuatApp(id: id, ten: FileManager.default.displayName(atPath: u.path).replacingOccurrences(of: ".app", with: ""), man: "an")) } }
        }
    }
    private func themAnh() {
        let o = NSOpenPanel(); o.allowedContentTypes = [.image]; o.prompt = "Dùng ảnh này"
        o.beginSheetModal(for: cuaSo) { [weak self] kq in if kq == .OK, let u = o.url { self?.them(anh: u) } }
    }
    /// Ảnh chụp có nền thì tách lấy chủ thể ngay trên máy, rồi cắt sát và thu nhỏ.
    func them(anh u: URL) {
        trang.lam("CaiDat.ban(true)")
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let d = Self.docAnh(u)
            DispatchQueue.main.async {
                guard let self else { return }
                self.trang.lam("CaiDat.ban(false)")
                let id = "rieng-" + UUID().uuidString.lowercased(), f = Kho.hinhRieng.appendingPathComponent(id + ".png")
                do {
                    guard let d else { throw CocoaError(.fileReadCorruptFile) }
                    try FileManager.default.createDirectory(at: Kho.hinhRieng, withIntermediateDirectories: true); try d.write(to: f)
                } catch { self.trang.lam("CaiDat.loi('Không đọc được ảnh này. Thử một ảnh PNG hoặc JPG khác.')"); return }
                var c = self.kho.c; c.tuTao.append(NhanVatRieng(id: id, ten: String(u.deletingPathExtension().lastPathComponent.prefix(24)), hinh: "rieng/\(id).png")); c.nhanVat = id; self.kho.c = self.kho.chuan(c)
            }
        }
    }
    private func xoaRieng(_ id: String) {
        guard let n = kho.c.tuTao.first(where: { $0.id == id }) else { return }
        var c = kho.c; c.tuTao.removeAll { $0.id == id }; kho.c = kho.chuan(c)
        if let h = n.hinh { try? FileManager.default.removeItem(at: Kho.hinhRieng.appendingPathComponent((h as NSString).lastPathComponent)) }
    }

    private static func docAnh(_ u: URL) -> Data? {
        guard let s = CGImageSourceCreateWithURL(u as CFURL, nil), var a = CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: 1024] as CFDictionary) else { return nil }
        if !coTrongSuot(a) {
            let q = VNGenerateForegroundInstanceMaskRequest(), h = VNImageRequestHandler(cgImage: a)
            if (try? h.perform([q])) != nil, let r = q.results?.first, let b = try? r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: true), let c = CIContext().createCGImage(CIImage(cvPixelBuffer: b), from: CIImage(cvPixelBuffer: b).extent) { a = c }
        } else if let c = catSat(a) { a = c }
        return NSBitmapImageRep(cgImage: a).representation(using: .png, properties: [:])
    }
    private static func alpha(_ a: CGImage) -> [UInt8]? {
        var d = [UInt8](repeating: 0, count: a.width * a.height)
        let ok = d.withUnsafeMutableBytes { p in CGContext(data: p.baseAddress, width: a.width, height: a.height, bitsPerComponent: 8, bytesPerRow: a.width, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.alphaOnly.rawValue).map { $0.draw(a, in: CGRect(x: 0, y: 0, width: a.width, height: a.height)); return true } ?? false }
        return ok ? d : nil
    }
    private static func coTrongSuot(_ a: CGImage) -> Bool { alpha(a).map { d in d.lazy.filter { $0 < 20 }.count > d.count / 50 } ?? false }
    private static func catSat(_ a: CGImage) -> CGImage? {
        guard let d = alpha(a) else { return nil }; var x0 = a.width, x1 = -1, y0 = a.height, y1 = -1
        for y in 0..<a.height { for x in 0..<a.width where d[y * a.width + x] > 12 { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y) } }
        return x1 < x0 ? nil : a.cropping(to: CGRect(x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1))
    }
    private static func png(_ i: NSImage, _ n: Int) -> Data? {
        guard let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: n, pixelsHigh: n, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { return nil }
        NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r); i.draw(in: NSRect(x: 0, y: 0, width: n, height: n)); NSGraphicsContext.restoreGraphicsState()
        return r.representation(using: .png, properties: [:])
    }
}
