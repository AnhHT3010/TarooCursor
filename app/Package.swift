// swift-tools-version:5.10
import PackageDescription
let package = Package(
    name: "TarooCursor",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "CConTro", publicHeadersPath: "include"),
        .executableTarget(name: "TarooCursor", dependencies: ["CConTro"], linkerSettings: [.linkedFramework("Carbon"), .linkedFramework("WebKit"), .linkedFramework("ServiceManagement")]),
    ]
)
