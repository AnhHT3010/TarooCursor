# TarooCursor

[Tiếng Việt](README.vi.md)

A tiny character that lives on your Mac. It runs after your mouse, reacts to what you do, sits on your windows, and can replace the system cursor.

![Six of the characters from five angles](tai-nguyen/gioi-thieu/nhan-vat.webp)

- **Seven characters:** Taroo the kangaroo, a cat, a rabbit, an astronaut hamster, a duck, a platypus detective and a capybara chairman. You can add your own from a picture or an emoji.
- **Each one behaves differently.** Click, and the cat scratches while the capybara stamps a seal. Drag a real file, and the rabbit pulls it in a carrot cart while the hamster tows it with a jetpack.
- **Custom cursors:** shape, colour, size, rotation and an emoji sticker.
- **Reminders** to drink water, stretch and rest your eyes.

The app's interface is in Vietnamese for now.

## Privacy

TarooCursor asks for no permissions and makes no network requests. Everything it can notice has its own switch under **Tính năng** (Features). Turning one off stops the app from reading that signal at all.

| Signal | What the app sees |
|---|---|
| Clicks | position and button |
| Scrolling | direction and speed |
| Typing | that a key was pressed, and whether it was Space. No other key is identified |
| Copying | that the clipboard changed, never its contents |
| Dragging | the kind of item (file, image, link, text), never its name or contents |
| Windows | position and size, never titles or contents |

![Feature switches](tai-nguyen/gioi-thieu/tinh-nang.webp)

## Install

Requires macOS 14 or later. To build from source you need Xcode, Node 20+ and pnpm:

```
pnpm install
./scripts/dong-goi.sh --cai          # build, install to /Applications and open
./scripts/dong-goi.sh                # build only, into ra/
./scripts/dong-goi.sh --phat-hanh    # universal build, zipped for release
```

Builds are ad-hoc signed by default, so macOS blocks a downloaded copy the first time. Open it once, then allow it in System Settings > Privacy & Security. To sign with your own certificate, set `KY="Developer ID Application: ..."`.

To uninstall, quit the app, then delete `/Applications/TarooCursor.app` and `~/Library/Application Support/TarooCursor`.

### If your cursor gets stuck

macOS has no public way to change the cursor system-wide, so the app uses a private API (the same one as Mousecape). It restores the original cursor when it hides or quits, and a small watchdog process does so if it crashes. If the cursor still looks wrong, run this or log out and back in:

```
"/Applications/TarooCursor.app/Contents/MacOS/TarooCursor" --tra-con-tro
```

## How it is built

A small Swift app draws a transparent, click-through window over the screen. The characters run inside it as TypeScript in a WKWebView, with WebGL meshes for the hand-drawn ones. There are no runtime dependencies.

| Path | Contents |
|---|---|
| `app/` | Swift: cursor, overlay window, menu bar, settings storage |
| `web/` | overlay page, settings page, click effects |
| `nhan-vat/` | the characters: `taroo/` is drawn in code, `khop/` holds the jointed ones |
| `scripts/` | build, art pipeline and checks |

Names and comments in the code are in Vietnamese. The [Vietnamese README](README.vi.md) covers the internals in detail. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.
