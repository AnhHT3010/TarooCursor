import AppKit

/// Chỉ chạy khi đặt TAROOCURSOR_KIEM=<file>: ghi trạng thái ra file mỗi nửa giây, và nhận lệnh từ <file>.lenh. Dùng để kiểm app đang chạy thật.
enum KiemThu {
    static let dang = ProcessInfo.processInfo.environment["TAROOCURSOR_KIEM"] != nil
    static func chay(_ d: DieuHanh) {
        guard let f = ProcessInfo.processInfo.environment["TAROOCURSOR_KIEM"] else { return }
        let lenh = f + ".lenh"
        Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { _ in
            if let s = try? String(contentsOfFile: lenh, encoding: .utf8) {
                try? FileManager.default.removeItem(atPath: lenh)
                for l in s.split(separator: "\n").map(String.init) {
                    if l.hasPrefix("js ") { d.san.trang.lam(String(l.dropFirst(3))) }
                    else if l == "cai-dat" { d.moCaiDat() } else if l.hasPrefix("cd ") { d.cuaSoCaiDat?.trang.lam(String(l.dropFirst(3))) } else if l == "bat-tat" { d.batTat() } else if l == "goi" { d.san.goiLai() }
                    else if l == "nhac" { d.nhac(d.kho.c.nhac[0]) }
                    else if l == "khoa" { d.san.khoa = true } else if l == "dong" { d.cuaSoCaiDat?.cuaSo.close() } else if l.hasPrefix("che-do ") { d.kho.r.cheDo = String(l.dropFirst(7)) }
                    else if l.hasPrefix("nhan-vat ") { d.kho.c.nhanVat = String(l.dropFirst(9)) }
                    else if l.hasPrefix("gan ") { let q = l.split(separator: " ").map(String.init); if q.count > 1 { d.kho.r.gan[q[1]] = q.count > 2 ? q[2] : nil } }
                    else if l.hasPrefix("dat ") {
                        // Gộp vào lựa chọn hiện tại, ví dụ dat {"cach": 200}
                        if let m = try? JSONSerialization.jsonObject(with: Data(l.dropFirst(4).utf8)) as? [String: Any], var c = try? JSONSerialization.jsonObject(with: Data(js(d.kho.r).utf8)) as? [String: Any], let r = { c.merge(m) { $1 }; return try? JSONDecoder().decode(CaiDatNhanVat.self, from: JSONSerialization.data(withJSONObject: c)) }() { d.kho.r = r }
                    }
                    else if l.hasPrefix("luot ") { let q = l.split(separator: " "); d.san.luotThu(Double(q[1]) ?? 3, giu: q.count > 2) }
                    else if l.hasPrefix("chuot ") { let q = l.split(separator: " ").compactMap { Double($0) }; if q.count == 2, let k = d.cuaSoCaiDat { d.san.chuotGia = NSPoint(x: k.cuaSo.frame.minX + q[0], y: k.cuaSo.frame.maxY - q[1]) } }
                    else if l.hasPrefix("anh ") { d.moCaiDat(); d.cuaSoCaiDat?.them(anh: URL(fileURLWithPath: String(l.dropFirst(4)))) }
                    else if l.hasPrefix("tinh-nang ") {
                        // Đổi công tắc chung, ví dụ tinh-nang {"nghePhim": false}
                        if let m = try? JSONSerialization.jsonObject(with: Data(l.dropFirst(10).utf8)) as? [String: Any], var c = try? JSONSerialization.jsonObject(with: Data(js(d.kho.c).utf8)) as? [String: Any], let k = { c.merge(m) { $1 }; return try? JSONDecoder().decode(CaiDat.self, from: JSONSerialization.data(withJSONObject: c)) }() { d.kho.c = k }
                    }
                    else if l.hasPrefix("man-hinh "), let i = Int(l.dropFirst(9)), i < NSScreen.screens.count { let r = NSScreen.screens[i].frame; d.san.chuotGia = NSPoint(x: r.midX, y: r.midY) } // Đưa nhân vật sang màn hình thứ i.
                    else if l.hasPrefix("con-tro ") { d.kho.r.conTro = String(l.dropFirst(8)) }
                    else if l.hasPrefix("ban-tay ") { d.kho.r.caBanTay = l.hasSuffix("1") }
                }
            }
            d.san.trang.evaluateJavaScript("San.soi()") { v, _ in
                let c = NSEvent.mouseLocation, w = d.cuaSoCaiDat?.cuaSo
                try? "web \(v ?? "nil")\nsan \(d.san.khung) bat \(d.san.oBat) toanMan \(d.san.toanMan)\nchuot \(c) loai \(ConTro.loai()) muiTen \(ConTro.doc(ConTro.muiTen[1])?.co ?? .zero) banTay \(ConTro.doc(ConTro.banTay[0])?.co ?? .zero) dangThay \(ConTro.dangThay)\nao \(d.san.ao) khu \(d.cuaSoCaiDat?.khuChoi?.khung ?? .zero) nhanVat \(d.kho.c.nhanVat) soRieng \(d.kho.c.tuTao.count)\ncuaSo \(w?.windowNumber ?? 0)\ngocCuaSo \(w?.frame.minX ?? 0) \(w?.frame.maxY ?? 0)\nlopNhanVat \(d.san.soCuaSo)\nnghe \(d.san.moTaNghe)\n".write(toFile: f, atomically: true, encoding: .utf8)
            }
        }
    }
}
