import WebKit

/// Phục vụ các file web nằm trong app qua địa chỉ taroocursor://app/. Không có đường nào ra mạng.
private final class Nguon: NSObject, WKURLSchemeHandler {
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        let ten = t.request.url!.lastPathComponent, kieu = ["html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml", "png": "image/png", "webp": "image/webp", "json": "application/json"][(ten as NSString).pathExtension]
        // Hình người dùng tự thêm nằm ở thư mục cài đặt, không nằm trong app.
        let duong = t.request.url!.path, rieng = duong.hasPrefix("/rieng/"), cho = rieng ? Kho.hinhRieng : Kho.web
        guard let kieu, !duong.contains(".."), let d = try? Data(contentsOf: cho.appendingPathComponent(rieng ? ten : String(duong.dropFirst()))) else { t.didFailWithError(URLError(.fileDoesNotExist)); return }
        t.didReceive(URLResponse(url: t.request.url!, mimeType: kieu, expectedContentLength: d.count, textEncodingName: "utf-8")); t.didReceive(d); t.didFinish()
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
}

/// Trang web trong suốt. Lệnh gửi trước khi trang sẵn sàng thì được giữ lại.
final class Trang: WKWebView, WKScriptMessageHandler, WKNavigationDelegate {
    private var sanSang = false, doi: [String] = []
    private let ten: String
    var khiBao: (([String: Any]) -> Void)?
    var khiSanSang: (() -> Void)?

    init(_ ten: String) {
        self.ten = ten
        let c = WKWebViewConfiguration(); c.setURLSchemeHandler(Nguon(), forURLScheme: "taroocursor"); c.websiteDataStore = .nonPersistent()
        c.preferences.inactiveSchedulingPolicy = .none; Self.veTheoManHinh(c.preferences)
        super.init(frame: .zero, configuration: c)
        c.userContentController.add(Yeu(self), name: "app"); navigationDelegate = self
        setValue(false, forKey: "drawsBackground"); underPageBackgroundColor = .clear
        nap()
    }
    /// WebKit mặc định giữ nhịp vẽ quanh 60 hình mỗi giây. Màn 100 hay 120 Hz thì bỏ giới hạn đó để vẽ đúng nhịp màn hình. Không có hàm này thì vẫn chạy như thường.
    private static func veTheoManHinh(_ p: WKPreferences) {
        let ds = NSSelectorFromString("_features"), dat = NSSelectorFromString("_setEnabled:forFeature:"), lop: AnyObject = WKPreferences.self
        guard ProcessInfo.processInfo.environment["TAROOCURSOR_60"] == nil, lop.responds(to: ds), p.responds(to: dat), let kq = lop.perform(ds)?.takeUnretainedValue() as? [NSObject],
              let f = kq.first(where: { $0.responds(to: NSSelectorFromString("key")) && $0.value(forKey: "key") as? String == "PreferPageRenderingUpdatesNear60FPSEnabled" }) else { return }
        typealias F = @convention(c) (AnyObject, Selector, Bool, AnyObject) -> Void
        unsafeBitCast(p.method(for: dat), to: F.self)(p, dat, false, f)
    }
    required init?(coder: NSCoder) { fatalError() }
    private func nap() { sanSang = false; load(URLRequest(url: URL(string: "taroocursor://app/\(ten).html")!)) }
    func lam(_ s: String) { if sanSang { evaluateJavaScript(s) { _, e in if let e { NSLog("TarooCursor: %@", "\(e)") } } } else { doi.append(s) } }
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let b = m.body as? [String: Any], let t = b["t"] as? String else { return }
        if t == "san-sang" { sanSang = true; khiSanSang?(); doi.forEach(lam); doi = [] } else { khiBao?(b) }
    }
    // Tiến trình vẽ bị hệ thống tắt (thiếu bộ nhớ): nạp lại, nhân vật trở lại như cũ.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { nap() }

    private final class Yeu: NSObject, WKScriptMessageHandler {
        weak var t: Trang?
        init(_ t: Trang) { self.t = t }
        func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { t?.userContentController(u, didReceive: m) }
    }
}
