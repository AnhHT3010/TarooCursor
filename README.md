# TarooCursor

[![Download for macOS v0.2.1](https://img.shields.io/badge/Download%20for%20macOS-v0.2.1-2566f5?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/AnhHT3010/TarooCursor/releases/download/v0.2.1/TarooCursor-0.2.1.zip)

macOS 14 or later · Apple Silicon and Intel · ZIP containing `TarooCursor.app`

[Tiếng Việt](README.vi.md) · [Downloads](https://github.com/AnhHT3010/TarooCursor/releases) · [Contributing](CONTRIBUTING.md)

A desktop companion for macOS. It follows your mouse, reacts to what you do, perches on windows, and can replace the system pointer. The app interface is in Vietnamese.

![Six TarooCursor characters shown from five angles](tai-nguyen/gioi-thieu/nhan-vat.webp)

## Download and compatibility

| Platform | Compatibility | Package |
| --- | --- | --- |
| macOS 14 Sonoma, macOS 15 Sequoia, macOS 26 Tahoe | macOS 14.0 minimum. Apple Silicon (arm64) and Intel (x86_64) | One universal `TarooCursor-<version>.zip` |
| macOS 13 Ventura and older | Below the minimum version | — |
| Windows 10 and 11 | Currently unsupported | No Windows build available |

The macOS versions above describe the build target. GitHub Actions builds on macOS 15. To propose a Windows port, open a [GitHub issue](https://github.com/AnhHT3010/TarooCursor/issues).

### Install on macOS

1. Use the download button at the top of this page to get `TarooCursor-0.2.1.zip`. [GitHub Releases](https://github.com/AnhHT3010/TarooCursor/releases) lists the available versions.
2. Double-click the ZIP in Finder to reveal `TarooCursor.app`, then drag the app to **Applications**.
3. Open TarooCursor from **Applications**. Its icon appears in the macOS menu bar, where you can choose a character or open **Cài đặt…** (Settings).

The packaging script uses ad-hoc signing by default. If macOS blocks a build you trust, Apple documents how to open it in **System Settings → Privacy & Security**. [Apple Support](https://support.apple.com/en-us/102445)

To update, quit TarooCursor from its menu bar icon and replace the app in **Applications**. To uninstall, quit and remove `/Applications/TarooCursor.app`. Delete `~/Library/Application Support/TarooCursor` if you also want to clear local settings.

## Features

- **Seven companions** including Taroo the kangaroo, a cat, a rabbit, an astronaut hamster, a duck, a platypus detective, and a capybara chairman. Add your own from an image or emoji.
- **Character-specific reactions.** The cat scratches where you click, the capybara stamps a seal, and the rabbit pulls a carrot cart when you drag a file.
- **Custom pointers** with adjustable shape, colour, size, rotation, and an emoji sticker.
- **Reminders** to drink water, stretch, and rest your eyes.

## Privacy

TarooCursor asks for no permissions and makes no network requests. Each signal has a switch under **Tính năng** (Features). Switching it off stops the app from reading that signal.

| Signal | What the app reads |
| --- | --- |
| Clicks | Position and button |
| Scrolling | Direction and speed |
| Typing | Whether a key was pressed and whether Space is down |
| Copying | A clipboard change indicator |
| Dragging | Item type, such as file, image, link, or text |
| Windows | Position and size |

![Feature switches in TarooCursor settings](tai-nguyen/gioi-thieu/tinh-nang.webp)

## Build from source

You need a Mac running macOS 14 or later, Xcode with Swift 5.10 or later, Node.js 20+, and pnpm. CI uses Node.js 22 and pnpm 10.

```bash
git clone https://github.com/AnhHT3010/TarooCursor.git
cd TarooCursor
pnpm install --frozen-lockfile
pnpm app
open ra/TarooCursor.app
```

Use `pnpm cai` to build, install to `/Applications`, and launch in one step. It replaces any copy at that path.

### Package a macOS release

```bash
pnpm install --frozen-lockfile
./scripts/dong-goi.sh --phat-hanh
```

The script builds a universal app in `ra/TarooCursor.app` and creates `ra/TarooCursor-<version>.zip`. The ZIP version comes from [package.json](package.json). To sign with a Developer ID certificate installed on your Mac, set `KY="Developer ID Application: …"` when running the script. Apple notarization is a separate step.

The [GitHub Actions workflow](.github/workflows/dung.yml) uploads a ZIP as a build artifact. Pushing a `v*` tag also creates a **draft** GitHub Release. Maintainers can align the tag with the package version, review the ZIP and release notes, then publish the draft to make the asset available through Releases.

## Contributing

Bug reports, feature proposals, documentation, code, and original artwork are welcome in English or Vietnamese.

1. Search [Issues](https://github.com/AnhHT3010/TarooCursor/issues) for existing reports. Include the app version, macOS version, chip type, and steps to reproduce a bug.
2. Use your fork or a branch you can push to. Run the checks in [CONTRIBUTING.md](CONTRIBUTING.md).
3. Open a [pull request](https://github.com/AnhHT3010/TarooCursor/pulls) with a summary and your test results. Add a screenshot or short recording for visual changes.

## Project layout

The Swift app draws a transparent, click-through overlay. A WKWebView runs the TypeScript characters and settings UI, with WebGL rendering for the hand-drawn characters.

| Path | Contents |
| --- | --- |
| [app/](app/) | Swift app, system pointer, overlay, menu bar, and local settings |
| [web/](web/) | Overlay and settings pages, input interactions, and click effects |
| [nhan-vat/](nhan-vat/) | Taroo and the other characters, behaviour, and artwork |
| [scripts/](scripts/) | Build, artwork tools, and checks |

Code names and comments are in Vietnamese. The [Vietnamese README](README.vi.md) covers the internals in more detail.

## Troubleshooting

The app uses a private macOS API for the system pointer. It restores the original pointer when hidden or closed. A watchdog handles unexpected exits. If the pointer still looks wrong, run the following command or log out and back in.

```bash
"/Applications/TarooCursor.app/Contents/MacOS/TarooCursor" --tra-con-tro
```

## License

TarooCursor is licensed under the [MIT License](LICENSE).
