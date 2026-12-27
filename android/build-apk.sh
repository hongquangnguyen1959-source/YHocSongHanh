#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AND="$ROOT/android"
OUT="$AND/build"
SDK="/opt/android-sdk"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
APK_OUT="$ROOT/releases/YHocSongHanh-v1.0.0.apk"

echo "==> 1. Building web bundle..."
(cd "$ROOT" && npm run build)

echo "==> 2. Syncing offline assets..."
rm -rf "$AND/assets/www" "$OUT"
mkdir -p "$AND/assets/www" "$OUT/compiled" "$OUT/gen" "$OUT/classes" "$OUT/dex" "$ROOT/releases"
cp -r "$ROOT/dist/"* "$AND/assets/www/"

echo "==> 3. Compiling Android resources (aapt2)..."
"$BT/aapt2" compile --dir "$AND/res" -o "$OUT/compiled/res.zip"

echo "==> 4. Linking APK skeleton..."
"$BT/aapt2" link \
  -o "$OUT/base.apk" \
  -I "$PLATFORM" \
  --manifest "$AND/AndroidManifest.xml" \
  -A "$AND/assets" \
  --java "$OUT/gen" \
  --auto-add-overlay \
  "$OUT/compiled/res.zip"

echo "==> 5. Compiling Java sources..."
javac -source 17 -target 17 \
  -classpath "$PLATFORM" \
  -d "$OUT/classes" \
  "$AND/src/vn/yhocsonghanh/app/MainActivity.java" \
  "$OUT/gen/vn/yhocsonghanh/app/R.java"

echo "==> 6. Converting classes to DEX (d8)..."
"$BT/d8" --release --min-api 24 --lib "$PLATFORM" \
  --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

echo "==> 7. Packaging classes.dex & aligning..."
cp "$OUT/base.apk" "$OUT/unsigned.apk"
(cd "$OUT/dex" && zip -u -q "$OUT/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "==> 8. Generating/reusing signing key & signing APK..."
KEYSTORE="$AND/release.jks"
PASS="${YHSH_KS_PASS:-yhocsonghanh2026}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "$PASS" -keypass "$PASS" \
    -alias yhsh \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Y Hoc Song Hanh, OU=Education, O=YHSH, L=Vietnam, C=VN"
fi

"$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass "pass:$PASS" \
  --key-pass "pass:$PASS" \
  --ks-key-alias yhsh \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$APK_OUT" \
  "$OUT/aligned.apk"

echo "==> 9. Verifying APK..."
"$BT/apksigner" verify --verbose "$APK_OUT"
ls -lh "$APK_OUT"
