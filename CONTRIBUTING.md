# Contributing / Đóng góp

Issues and pull requests are welcome in English or Vietnamese.

## Before you open a pull request

```
pnpm install
pnpm kiem-kieu               # type check
pnpm web                     # build the web part
swift build --package-path app
```

To check how a character reacts without touching your real mouse:

```
swiftc -O scripts/khop/wk.swift -o ra/wk
WK=ra/wk python3 scripts/khop/kiem-an.py tho vit
```

`scripts/chay-kiem.sh`, `scripts/kiem.py` and `scripts/kiem-tinh-nang.py` drive the real app. They quit a running TarooCursor first.

## Ground rules

- **Privacy comes first.** No network requests and no new permissions. Anything new the app notices needs its own switch, and turning it off must stop the reading, not only the reaction.
- **Always give the cursor back.** Run `scripts/kiem-con-tro.sh <temp dir>` after touching `ConTro.swift`.
- `nhan-vat/taroo/may/` is copied from another project. Please open an issue instead of editing it.
- Only contribute art you made or have the right to share. No characters owned by someone else.
