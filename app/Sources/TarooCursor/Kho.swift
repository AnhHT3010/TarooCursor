import AppKit

/// Mô tả một nhân vật, đọc từ web/nhan-vat trong app. Màn Cài đặt đọc cùng dữ liệu này.
struct NhanVat: Codable, Identifiable {
    struct Co: Codable { var nhoNhat, lonNhat, macDinh: Double }
    struct Mau: Codable { var khoa, ten: String }
    struct BangMau: Codable { var id, ten: String; var mau: [String: String] }
    struct Hanh: Codable { var khoa, ten: String; var moTa: String?; var nhom: String; var macDinh: Bool }
    struct DongTac: Codable { var khoa, ten, nhom: String }
    struct Nhac: Codable { var loi: String; var phut: Int; var dongTac: String }
    struct TrangThai: Codable { var khoa, ten, dongTac, cach: String; var gan: Bool?; var macDinh: String? }
    struct ConTroGoc: Codable { var kieu, to, vien: String }
    var id, ten, moTa: String
    var hinh: String?, emoji: String?, dang: Bool?
    var co: Co, mau: [Mau], bangMau: [BangMau], hanh: [Hanh], nhac: [Nhac], dongTac: [DongTac], trangThai: [TrangThai], conTroMacDinh: ConTroGoc
}
struct KieuConTro: Codable, Identifiable { var id, ten: String; var xoay: Double; var duong: String }

/// Lựa chọn riêng của từng nhân vật.
struct CaiDatNhanVat: Codable, Equatable {
    var cheDo = "theo", co = 80.0, doMo = 1.0
    /// Khoảng cách từ con trỏ (px), đứng thấp hay cao hơn (px), số lần nhanh hơn, bao nhiêu giây thì ngủ.
    var cach = 50.0, lech = 0.0, tocDo = 0.53, hieuDong = 0.7, ngu = 46.0
    var mau: [String: String] = [:], hanh: [String: Bool] = [:], gan: [String: String] = [:]
    /// "that": giữ con trỏ của máy.
    var conTro = "", coConTro = 1.0, xoayConTro = 0.0, dayVien = 3.4, moConTro = 1.0, toConTro = "", vienConTro = "", caBanTay = false
    /// Emoji dán cạnh con trỏ, và cỡ của nó (px, khi con trỏ 100%).
    var nhan = "", coNhan = 20.0
    init() {}
    init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        func doc<T: Decodable>(_ k: CodingKeys, _ m: T) -> T { (try? c.decodeIfPresent(T.self, forKey: k)) ?? m }
        cheDo = doc(.cheDo, cheDo); co = doc(.co, co); doMo = doc(.doMo, doMo); cach = doc(.cach, cach); lech = doc(.lech, lech); tocDo = doc(.tocDo, tocDo); hieuDong = doc(.hieuDong, hieuDong); ngu = doc(.ngu, ngu)
        mau = doc(.mau, mau); hanh = doc(.hanh, hanh); gan = doc(.gan, gan); conTro = doc(.conTro, conTro); coConTro = doc(.coConTro, coConTro); xoayConTro = doc(.xoayConTro, xoayConTro); dayVien = doc(.dayVien, dayVien)
        moConTro = doc(.moConTro, moConTro); toConTro = doc(.toConTro, toConTro); vienConTro = doc(.vienConTro, vienConTro); caBanTay = doc(.caBanTay, caBanTay); nhan = doc(.nhan, nhan); coNhan = doc(.coNhan, coNhan)
    }
}
/// Nhân vật người dùng tự thêm, từ một tấm ảnh hoặc một emoji.
struct NhanVatRieng: Codable, Equatable { var id, ten: String; var hinh: String?; var emoji: String? }
struct LoiNhac: Codable, Equatable, Identifiable { var id = UUID(); var bat = false; var loi: String; var phut: Int; var dongTac: String }
struct LuatApp: Codable, Equatable, Identifiable { var id: String; var ten: String; var man: String }

struct CaiDat: Codable, Equatable {
    var bat = true, nhanVat = "taroo", rieng: [String: CaiDatNhanVat] = [:]
    var anToanManHinh = false, dauCuaSo = true, batChuot = true, phimTat = true
    /// Công tắc chung cho mọi nhân vật. Các mục nghe...: tắt là app thôi đọc tín hiệu đó, không chỉ giấu phản ứng.
    var thayConTro = true, hieuUng = true, batNhac = true, ngheBam = true, ngheCuon = true, nghePhim = true, ngheChep = true, ngheKeo = true, nhePin = false
    var tuTao: [NhanVatRieng] = []
    var nhac: [LoiNhac] = [], luat: [LuatApp] = [], daMo = false
    init() {}
    /// Thiếu hay hỏng mục nào thì mục đó lấy mặc định, để bản sau thêm mục mới không làm mất lựa chọn cũ.
    init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self), g = CaiDat()
        func doc<T: Decodable>(_ k: CodingKeys, _ m: T) -> T { (try? c.decodeIfPresent(T.self, forKey: k)) ?? m }
        bat = doc(.bat, g.bat); nhanVat = doc(.nhanVat, g.nhanVat); rieng = doc(.rieng, g.rieng); anToanManHinh = doc(.anToanManHinh, g.anToanManHinh); dauCuaSo = doc(.dauCuaSo, g.dauCuaSo)
        batChuot = doc(.batChuot, g.batChuot); phimTat = doc(.phimTat, g.phimTat); nhac = doc(.nhac, g.nhac); luat = doc(.luat, g.luat); daMo = doc(.daMo, g.daMo); tuTao = doc(.tuTao, g.tuTao)
        thayConTro = doc(.thayConTro, g.thayConTro); hieuUng = doc(.hieuUng, g.hieuUng); batNhac = doc(.batNhac, g.batNhac); ngheBam = doc(.ngheBam, g.ngheBam); ngheCuon = doc(.ngheCuon, g.ngheCuon)
        nghePhim = doc(.nghePhim, g.nghePhim); ngheChep = doc(.ngheChep, g.ngheChep); ngheKeo = doc(.ngheKeo, g.ngheKeo); nhePin = doc(.nhePin, g.nhePin)
    }
}

/// Các công tắc chung, theo thứ tự hiện trong thanh menu.
let TINH_NANG: [(ten: String, khoa: WritableKeyPath<CaiDat, Bool>)] = [
    ("Thay con trỏ chuột", \.thayConTro), ("Hiệu ứng ở chỗ bấm", \.hieuUng), ("Lời nhắc", \.batNhac),
    ("Theo cú bấm chuột", \.ngheBam), ("Theo cuộn trang", \.ngheCuon), ("Theo gõ phím", \.nghePhim), ("Theo sao chép", \.ngheChep), ("Theo kéo tệp, cửa sổ", \.ngheKeo),
]

/// Nơi giữ lựa chọn. Đổi ở đâu cũng được, app nghe `khiDoi` rồi áp dụng.
final class Kho {
    static let thuMuc: URL = {
        if let t = ProcessInfo.processInfo.environment["TAROOCURSOR_THU_MUC"] { return URL(fileURLWithPath: t, isDirectory: true) }
        return FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("TarooCursor", isDirectory: true)
    }()
    static let web = Bundle.main.resourceURL!.appendingPathComponent("web", isDirectory: true)
    private static var file: URL { thuMuc.appendingPathComponent("cai-dat.json") }

    static var hinhRieng: URL { thuMuc.appendingPathComponent("hinh", isDirectory: true) }

    private let coSan: [NhanVat], khuon: NhanVat
    let conTro: [KieuConTro]
    var c: CaiDat { didSet { if c != oldValue { henLuu(); khiDoi?() } } }
    var khiDoi: (() -> Void)?
    private var hen: DispatchWorkItem?

    init() {
        func doc<T: Decodable>(_ t: String) -> T { try! JSONDecoder().decode(T.self, from: Data(contentsOf: Self.web.appendingPathComponent("nhan-vat/\(t).json"))) }
        coSan = doc("danh-sach"); khuon = doc("khuon"); conTro = doc("con-tro")
        c = (try? JSONDecoder().decode(CaiDat.self, from: Data(contentsOf: Self.file))) ?? CaiDat()
        if c.nhac.isEmpty && !c.daMo { c.nhac = coSan[0].nhac.map { LoiNhac(loi: $0.loi, phut: $0.phut, dongTac: $0.dongTac) } }
        c = chuan(c)
    }
    /// Có sẵn, rồi tới những con người dùng tự thêm.
    var nhanVat: [NhanVat] { coSan + c.tuTao.map { var n = khuon; n.id = $0.id; n.ten = $0.ten; n.moTa = "Bạn tự thêm."; n.hinh = $0.hinh; n.emoji = $0.emoji; return n } }
    var nv: NhanVat { let ds = nhanVat; return ds.first { $0.id == c.nhanVat } ?? ds[0] }
    var r: CaiDatNhanVat { get { c.rieng[c.nhanVat] ?? CaiDatNhanVat() } set { c.rieng[c.nhanVat] = newValue } }
    func macDinhNhanVat() { var m = c; m.rieng[m.nhanVat] = nil; c = chuan(m) }

    /// Điền phần còn thiếu và giữ mọi số trong khoảng dùng được, dù file bị sửa tay.
    func chuan(_ v: CaiDat) -> CaiDat {
        var m = v; let ds = coSan + m.tuTao.map { var n = khuon; n.id = $0.id; return n }
        if !ds.contains(where: { $0.id == m.nhanVat }) { m.nhanVat = ds[0].id }
        for i in m.nhac.indices { m.nhac[i].phut = min(max(m.nhac[i].phut, 1), 240) }
        m.rieng = m.rieng.filter { k, _ in ds.contains { $0.id == k } }
        for n in ds { m.rieng[n.id] = dayDu(m.rieng[n.id], n) }
        return m
    }
    private func dayDu(_ cu: CaiDatNhanVat?, _ n: NhanVat) -> CaiDatNhanVat {
        var r = cu ?? CaiDatNhanVat(); if cu == nil { r.co = n.co.macDinh }
        func kep(_ k: WritableKeyPath<CaiDatNhanVat, Double>, _ a: Double, _ b: Double) { let v = r[keyPath: k]; r[keyPath: k] = v.isFinite ? min(max(v, a), b) : a }
        kep(\.co, n.co.nhoNhat, n.co.lonNhat); kep(\.doMo, 0.1, 1); kep(\.cach, 0, 400); kep(\.lech, -200, 200); kep(\.tocDo, 0.2, 3); kep(\.hieuDong, 0.3, 3); kep(\.ngu, 5, 600)
        kep(\.coConTro, 0.5, 4); kep(\.xoayConTro, -180, 180); kep(\.dayVien, 0, 8); kep(\.moConTro, 0.2, 1); kep(\.coNhan, 8, 48); r.nhan = String(r.nhan.prefix(1))
        for (k, v) in n.bangMau.first?.mau ?? [:] where r.mau[k] == nil { r.mau[k] = v }
        for h in n.hanh where r.hanh[h.khoa] == nil { r.hanh[h.khoa] = h.macDinh }
        if r.toConTro.isEmpty { r.toConTro = n.conTroMacDinh.to }; if r.vienConTro.isEmpty { r.vienConTro = n.conTroMacDinh.vien }
        if r.conTro != "that", !conTro.contains(where: { $0.id == r.conTro }) { r.conTro = n.conTroMacDinh.kieu }
        return r
    }
    /// Kéo thanh trượt đổi rất nhanh, nên gom lại rồi mới ghi đĩa.
    private func henLuu() { hen?.cancel(); let w = DispatchWorkItem { [weak self] in self?.luu() }; hen = w; DispatchQueue.main.asyncAfter(deadline: .now() + 0.4, execute: w) }
    func luu() {
        hen?.cancel(); hen = nil
        try? FileManager.default.createDirectory(at: Self.thuMuc, withIntermediateDirectories: true)
        let e = JSONEncoder(); e.outputFormatting = [.prettyPrinted, .sortedKeys]
        try? e.encode(c).write(to: Self.file, options: .atomic)
    }
}
/// Đổi một giá trị thành chữ JSON để ghép an toàn vào lệnh JavaScript.
func js<T: Encodable>(_ v: T) -> String { (try? JSONEncoder().encode(v)).flatMap { String(data: $0, encoding: .utf8) } ?? "null" }
