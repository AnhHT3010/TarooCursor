#!/bin/bash
# Dựng TarooCursor.app vào ra/. --cai: cài vào /Applications và mở lên. --phat-hanh: bản chạy cả máy Intel lẫn Apple Silicon, nén thành ra/TarooCursor-<phiên bản>.zip.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/dung-web.mjs
KIEN=(); [ "${1:-}" = "--phat-hanh" ] && KIEN=(--arch arm64 --arch x86_64)
LENH=(swift build --package-path app -c release --product TarooCursor ${KIEN[@]+"${KIEN[@]}"})
"${LENH[@]}"; BIN="$("${LENH[@]}" --show-bin-path)"
APP="ra/TarooCursor.app"; C="$APP/Contents"
rm -rf "$APP"; mkdir -p "$C/MacOS" "$C/Resources"
cp "$BIN/TarooCursor" "$C/MacOS/TarooCursor"
cp -R ra/web "$C/Resources/web"
cp LICENSE tai-nguyen/TarooCursor.icns tai-nguyen/menu.png "$C/Resources/"
PB=$(node -p "require('./package.json').version" 2>/dev/null || echo 0.1.0)
cat > "$C/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>vn.taroocursor.app</string>
<key>CFBundleName</key><string>TarooCursor</string>
<key>CFBundleDisplayName</key><string>TarooCursor</string>
<key>CFBundleExecutable</key><string>TarooCursor</string>
<key>CFBundleIconFile</key><string>TarooCursor</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$PB</string>
<key>CFBundleVersion</key><string>2</string>
<key>CFBundleDevelopmentRegion</key><string>vi</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
<key>LSUIElement</key><true/>
<key>LSApplicationCategoryType</key><string>public.app-category.lifestyle</string>
</dict></plist>
P
BAN_QUYEN=$(sed -n 's/^Copyright (c) /© /p' LICENSE)
[ -n "$BAN_QUYEN" ]
plutil -insert NSHumanReadableCopyright -string "$BAN_QUYEN" "$C/Info.plist"
codesign --force --sign "${KY:--}" "$APP"
echo "Xong: $APP"
if [ "${1:-}" = "--phat-hanh" ]; then Z="ra/TarooCursor-$PB.zip"; rm -f "$Z"; ditto -c -k --keepParent "$APP" "$Z"; echo "Gói phát hành: $Z"; fi
if [ "${1:-}" = "--cai" ]; then
  DICH="/Applications/TarooCursor.app"
  pkill -TERM -x TarooCursor 2>/dev/null && sleep 1 || true
  rm -rf "$DICH"; ditto "$APP" "$DICH"; open "$DICH"; echo "Đã cài: $DICH"
fi
