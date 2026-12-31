import AppKit
import CConTro

/// Một bộ hình con trỏ: cỡ, điểm bấm, và ảnh ở nhiều độ nét.
struct BoHinh {
    var co: CGSize, diem: CGPoint, khung: UInt = 1, nhip: CGFloat = 0, anh: [CGImage]
}

/// Đổi hình con trỏ của cả máy và trả lại đúng hình gốc.
///
/// Trên macOS 26, `ArrowS` mới là hình mũi tên thật, `Arrow` trỏ theo nó; bản cũ thì ngược lại. Vì vậy luôn ghi cả hai.
enum ConTro {
    static let muiTen = ["com.apple.coregraphics.Arrow", "com.apple.coregraphics.ArrowS", "com.apple.coregraphics.ArrowCtx"]
    static let banTay = ["com.apple.cursor.13"]

    static var thuMuc: URL { Kho.thuMuc.appendingPathComponent("con-tro-goc", isDirectory: true) }
    /// Có file này nghĩa là con trỏ đang bị thay: bản lưu là hình gốc, không được lưu đè.
    static var co: URL { thuMuc.appendingPathComponent("dang-thay") }
    static var dangThay: Bool { FileManager.default.fileExists(atPath: co.path) }

    static func doc(_ ten: String) -> BoHinh? {
        var s = CGSize.zero, h = CGPoint.zero, f: UInt = 0, d: CGFloat = 0, a: Unmanaged<CFArray>?
        guard CGSCopyRegisteredCursorImages(CGSMainConnectionID(), ten, &s, &h, &f, &d, &a) == .success, let anh = a?.takeRetainedValue() as? [CGImage], !anh.isEmpty else { return nil }
        return BoHinh(co: s, diem: h, khung: f, nhip: d, anh: anh)
    }
    @discardableResult static func ghi(_ ten: String, _ b: BoHinh) -> Bool {
        var seed: Int32 = 0
        return CGSRegisterCursorWithImages(CGSMainConnectionID(), ten, true, true, b.co, b.diem, b.khung, b.nhip, b.anh as CFArray, &seed) == .success
    }

    // MARK: Bản lưu hình gốc

    private struct Luu: Codable { var w, h, x, y, nhip: Double; var khung: UInt; var anh: [Anh]; struct Anh: Codable { var w, h: Int; var diem: Data } }
    private static let khongMau = CGColorSpace(name: CGColorSpace.sRGB)!
    private static let kieu = CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
    private static func file(_ ten: String) -> URL { thuMuc.appendingPathComponent(ten + ".plist") }

    /// Hình gốc giữ trong bộ nhớ, phòng khi thư mục bản lưu bị xoá lúc app đang chạy. App và người gác đều gọi lúc khởi động.
    private static var nho: [String: BoHinh] = [:]
    static func nhoGoc() { for t in muiTen + banTay { nho[t] = dangThay ? docLuu(t) : doc(t) } }

    private static func luu(_ ten: String) -> Bool {
        guard let b = nho[ten] ?? doc(ten) else { return false }
        let anh = b.anh.compactMap { a -> Luu.Anh? in
            guard let c = CGContext(data: nil, width: a.width, height: a.height, bitsPerComponent: 8, bytesPerRow: a.width * 4, space: khongMau, bitmapInfo: kieu) else { return nil }
            c.draw(a, in: CGRect(x: 0, y: 0, width: a.width, height: a.height))
            return c.data.map { .init(w: a.width, h: a.height, diem: Data(bytes: $0, count: a.width * a.height * 4)) }
        }
        guard anh.count == b.anh.count else { return false }
        let l = Luu(w: b.co.width, h: b.co.height, x: b.diem.x, y: b.diem.y, nhip: b.nhip, khung: b.khung, anh: anh), e = PropertyListEncoder(); e.outputFormat = .binary
        return (try? e.encode(l).write(to: file(ten), options: .atomic)) != nil
    }
    private static func docLuu(_ ten: String) -> BoHinh? {
        guard let d = try? Data(contentsOf: file(ten)), let l = try? PropertyListDecoder().decode(Luu.self, from: d) else { return nil }
        let anh = l.anh.compactMap { a in CGDataProvider(data: a.diem as CFData).flatMap { CGImage(width: a.w, height: a.h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: a.w * 4, space: khongMau, bitmapInfo: CGBitmapInfo(rawValue: kieu), provider: $0, decode: nil, shouldInterpolate: false, intent: .defaultIntent) } }
        return anh.isEmpty ? nil : BoHinh(co: CGSize(width: l.w, height: l.h), diem: CGPoint(x: l.x, y: l.y), khung: l.khung, nhip: l.nhip, anh: anh)
    }

    /// Thay con trỏ. Chưa lưu được hình gốc thì không thay, vì sẽ không trả lại được.
    @discardableResult static func thay(_ b: BoHinh, caBanTay: Bool) -> Bool {
        let fm = FileManager.default, tatCa = muiTen + banTay
        if !dangThay {
            try? fm.createDirectory(at: thuMuc, withIntermediateDirectories: true)
            guard muiTen.prefix(2).contains(where: { doc($0) != nil }), tatCa.allSatisfy({ doc($0) == nil || luu($0) }), fm.createFile(atPath: co.path, contents: nil) else { return false }
        }
        var duoc = true
        for t in muiTen where docLuu(t) != nil { duoc = ghi(t, b) && duoc }
        for t in banTay { if caBanTay { ghi(t, b) } else if let g = docLuu(t) { ghi(t, g) } }
        return duoc
    }
    /// Trả lại hình gốc. Gọi nhiều lần cũng không sao.
    @discardableResult static func tra() -> Bool {
        // Mất bản lưu mà hình đang hiện khác hình gốc: vẫn phải trả.
        guard dangThay || nho.contains(where: { t, g in doc(t)?.co != g.co }) else { return true }
        var duoc = true
        for t in muiTen + banTay { if let g = docLuu(t) ?? nho[t] { duoc = ghi(t, g) && duoc } }
        if duoc { try? FileManager.default.removeItem(at: co) }
        return duoc
    }
    /// Hệ thống có tự đặt lại hình của nó không (thức dậy, đổi màn hình, đổi người dùng).
    static func conDung(_ b: BoHinh) -> Bool { doc(muiTen[1]).map { $0.co == b.co && $0.anh.count == b.anh.count } ?? true }

    // MARK: Vẽ

    /// Vẽ một kiểu con trỏ. Gốc (0, 0) của đường vẽ là điểm bấm.
    static func ve(_ k: KieuConTro, _ r: CaiDatNhanVat) -> BoHinh {
        let phong = r.coConTro
        let p = CGMutablePath(); p.addPath(duong(k.duong), transform: CGAffineTransform(rotationAngle: (k.xoay + r.xoayConTro) * .pi / 180).concatenating(CGAffineTransform(scaleX: phong, y: phong)))
        let net = r.dayVien * phong, hinh = p.boundingBoxOfPath; var o = hinh.insetBy(dx: -net / 2 - 1.5, dy: -net / 2 - 1.5)
        // Nhãn dán nằm ở góc dưới bên phải, đè nhẹ lên con trỏ.
        let cn = r.coNhan * phong, oNhan = CGRect(x: hinh.maxX - cn * 0.35, y: hinh.maxY - cn * 0.6, width: cn * 1.2, height: cn * 1.2); if !r.nhan.isEmpty { o = o.union(oNhan) }
        let s = CGSize(width: ceil(o.width), height: ceil(o.height))
        let to = NSColor(hex: r.toConTro), vien = NSColor(hex: r.vienConTro)
        let anh = [1.0, 2, 5, 10].compactMap { n -> CGImage? in
            guard let c = CGContext(data: nil, width: Int(s.width * n), height: Int(s.height * n), bitsPerComponent: 8, bytesPerRow: 0, space: khongMau, bitmapInfo: kieu) else { return nil }
            c.translateBy(x: 0, y: s.height * n); c.scaleBy(x: n, y: -n); c.translateBy(x: -o.minX, y: -o.minY)
            c.setAlpha(r.moConTro); c.beginTransparencyLayer(auxiliaryInfo: nil)
            if net > 0 { c.setLineJoin(.round); c.setLineWidth(net); c.setStrokeColor(vien.cgColor); c.addPath(p); c.strokePath() }
            c.setFillColor(to.cgColor); c.addPath(p); c.fillPath()
            if !r.nhan.isEmpty { NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(cgContext: c, flipped: true); (r.nhan as NSString).draw(at: oNhan.origin, withAttributes: [.font: NSFont.systemFont(ofSize: cn)]); NSGraphicsContext.restoreGraphicsState() }
            c.endTransparencyLayer()
            return c.makeImage()
        }
        return BoHinh(co: s, diem: CGPoint(x: min(max(-o.minX, 0), s.width - 1), y: min(max(-o.minY, 0), s.height - 1)), anh: anh)
    }
    /// Đọc đường vẽ SVG, chỉ gồm lệnh tuyệt đối M, L, C, Z.
    static func duong(_ s: String) -> CGPath {
        let p = CGMutablePath(); var lenh: Character = "M", so: [CGFloat] = [], chu = ""
        func xongSo() { if let v = Double(chu) { so.append(v) }; chu = "" }
        func xong() {
            xongSo(); let q = stride(from: 0, to: so.count - 1, by: 2).map { CGPoint(x: so[$0], y: so[$0 + 1]) }
            switch lenh {
            case "M": q.first.map { p.move(to: $0) }
            case "L": q.forEach { p.addLine(to: $0) }
            case "C": for i in stride(from: 0, to: q.count - 2, by: 3) { p.addCurve(to: q[i + 2], control1: q[i], control2: q[i + 1]) }
            case "Z": p.closeSubpath()
            default: break
            }
            so = []
        }
        for c in s {
            if c.isLetter { xong(); lenh = c; if c == "Z" { xong(); lenh = " " } }
            else if c == " " || c == "," { xongSo() }
            else if c == "-" { xongSo(); chu = "-" }
            else { chu.append(c) }
        }
        xong(); return p
    }

    // MARK: Nhận ra con trỏ đang hiện

    private static func khoa(_ c: NSCursor) -> String { "\(Int(c.image.size.width))x\(Int(c.image.size.height))@\(Int(c.hotSpot.x)),\(Int(c.hotSpot.y))" }
    private static let bang: [String: String] = {
        var b: [String: String] = [:]
        for (c, t) in [(NSCursor.iBeam, "text"), (.openHand, "grab"), (.closedHand, "grabbing"), (.resizeLeftRight, "ew-resize"), (.resizeUpDown, "ns-resize"), (.resizeLeft, "ew-resize"), (.resizeRight, "ew-resize"), (.resizeUp, "ns-resize"), (.resizeDown, "ns-resize"), (.crosshair, "crosshair"), (.operationNotAllowed, "not-allowed"), (.dragCopy, "copy"), (.contextualMenu, "context-menu")] { b[khoa(c)] = t }
        // Trên macOS mới, con trỏ menu trùng cỡ với mũi tên thường, nên không phân biệt được: coi là mũi tên.
        b[khoa(.arrow)] = nil; return b
    }()
    /// Tên CSS của con trỏ hệ thống đang hiện. Không cần quyền nào.
    static func loai() -> String { NSCursor.currentSystem.flatMap { bang[khoa($0)] } ?? "default" }
}

extension NSColor {
    convenience init(hex: String) {
        let n = UInt32(hex.dropFirst(), radix: 16) ?? 0
        self.init(srgbRed: CGFloat(n >> 16 & 255) / 255, green: CGFloat(n >> 8 & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1)
    }
    var hex: String {
        guard let c = usingColorSpace(.sRGB) else { return "#000000" }
        return String(format: "#%02x%02x%02x", Int((min(max(c.redComponent, 0), 1) * 255).rounded()), Int((min(max(c.greenComponent, 0), 1) * 255).rounded()), Int((min(max(c.blueComponent, 0), 1) * 255).rounded()))
    }
}
