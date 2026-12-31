# Contributing / Đóng góp

Issues and pull requests are welcome in English or Vietnamese. See the [English README](README.md) or [hướng dẫn tiếng Việt](README.vi.md) for build requirements and the project layout.

## Report a bug or propose a change

Search [GitHub Issues](https://github.com/AnhHT3010/TarooCursor/issues) first. For a bug, include the TarooCursor version, macOS version, chip type (Apple Silicon or Intel), the steps to reproduce it, and what you expected to see. For a feature, describe the use case and how you would expect it to work.

## Prepare a pull request

Make the change on a branch in your fork or in a clone you can push to. Run these commands from the repository root on macOS.

```bash
pnpm install --frozen-lockfile
pnpm kiem-kieu
pnpm web
swift build --package-path app
```

Run `pnpm app` if you need the app bundle for manual testing or the app-driven checks. To check how the rabbit and duck react without touching your real mouse, build the offscreen viewer and run the character check.

```bash
mkdir -p ra
swiftc -O scripts/khop/wk.swift -o ra/wk
WK=ra/wk python3 scripts/khop/kiem-an.py tho vit
```

The app-driven checks use a separate settings directory. `scripts/chay-kiem.sh` quits any running TarooCursor before starting the test instance. After changing cursor behaviour in `ConTro.swift`, run `./scripts/kiem-con-tro.sh "$(mktemp -d)"` against the newly built bundle to verify that the app restores the original pointer.

In your pull request, link the related issue if one exists, explain the change, and list the checks you ran. Include a screenshot or short recording for visual changes.

## Project conventions

- Keep the app offline and preserve its existing permissions. Any new signal the app reads needs its own switch that stops reading it when disabled.
- Open an issue for changes to `nhan-vat/taroo/may/`. The [Vietnamese README](README.vi.md#cập-nhật-taroo-từ-stride) describes how maintainers sync that directory from Stride.
- Contribute artwork you created or have permission to share. Include its source when it comes from another author.
