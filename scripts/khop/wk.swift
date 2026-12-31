import AppKit
import WebKit
// wk <url> <w> <h> <steps.json> ; steps: [{"js":..}|{"wait":ms}|{"shot":path,"rect":[x,y,w,h]}]
let a = CommandLine.arguments
let W = Double(a[2])!, H = Double(a[3])!
let steps = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[4]))) as! [[String: Any]]
let app = NSApplication.shared; app.setActivationPolicy(.prohibited)
class D: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { print("LOG", m.body) }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if !started { started = true; Task { @MainActor in await go(w); exit(0) } } }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("FAIL", e); exit(1) }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("FAIL", e); exit(1) }
  var started = false
  @MainActor func go(_ w: WKWebView) async {
    for s in steps {
      if let ms = s["wait"] as? Double { try? await Task.sleep(nanoseconds: UInt64(ms * 1e6)) }
      if let js = s["js"] as? String {
        do { let r = try await w.callAsyncJavaScript(js, arguments: [:], in: nil, contentWorld: .page); if let r = r { print(r) } }
        catch { print("JSERR", (error as NSError).userInfo) } }
      if let p = s["shot"] as? String {
        let c = WKSnapshotConfiguration(); c.afterScreenUpdates = true
        if let r = s["rect"] as? [Double] { c.rect = CGRect(x: r[0], y: r[1], width: r[2], height: r[3]) }
        do { let i = try await w.takeSnapshot(configuration: c)
          let b = NSBitmapImageRep(data: i.tiffRepresentation!)!
          try b.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: p)) } catch { print("SHOTERR", error) } }
    }
  }
}
class Im: NSObject, WKScriptMessageHandler { func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {} }
let d = D(); let cfg = WKWebViewConfiguration(); cfg.websiteDataStore = .nonPersistent()
cfg.userContentController.add(d, name: "log"); cfg.userContentController.add(Im(), name: "app")
cfg.userContentController.addUserScript(WKUserScript(source: "addEventListener('error',e=>webkit.messageHandlers.log.postMessage('ERR '+e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>webkit.messageHandlers.log.postMessage('REJ '+e.reason));for(const k of['error','warn']){const o=console[k];console[k]=(...x)=>{webkit.messageHandlers.log.postMessage(k+' '+x.join(' '));o(...x)}}", injectionTime: .atDocumentStart, forMainFrameOnly: true))
let v = WKWebView(frame: CGRect(x: 0, y: 0, width: W, height: H), configuration: cfg)
v.navigationDelegate = d
let sel = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")
if v.responds(to: sel) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void
  unsafeBitCast(v.method(for: sel), to: F.self)(v, sel, false) }
let win = NSWindow(contentRect: CGRect(x: -20000, y: -20000, width: W, height: H), styleMask: .borderless, backing: .buffered, defer: false)
win.contentView = v; win.orderBack(nil)
v.load(URLRequest(url: URL(string: a[1])!))
DispatchQueue.main.asyncAfter(deadline: .now() + 100) { print("TIMEOUT"); exit(2) }
app.run()
