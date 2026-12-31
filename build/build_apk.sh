#!/usr/bin/env bash
# OBJECT SLAP BATTLE — APK build pipeline (no Gradle, no Android SDK: d8 + aapt2 + apksigner + ecj + JDK)
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
TC="$ROOT/.toolchain/android"
JAVA="$ROOT/.toolchain/py/jdk4py/java-runtime/bin/java"
BUILD="$ROOT/build/apk"
OUT="$ROOT/dist/ObjectSlapBattle.apk"

if [ ! -x "$JAVA" ]; then echo "JDK missing: pip install --target .toolchain/py jdk4py"; exit 1; fi
if [ ! -f "$TC/d8.jar" ]; then echo "toolchain missing in .toolchain/android"; exit 1; fi

echo "==> clean"
rm -rf "$BUILD"
mkdir -p "$BUILD/classes" "$BUILD/dex" "$BUILD/res" "$BUILD/assets" "$ROOT/dist"

echo "==> 1/6 aapt2 compile resources"
"$TC/aapt2" compile --dir "$ROOT/android/res" -o "$BUILD/res/compiled.zip"

echo "==> 2/6 aapt2 link (manifest + resources)"
"$TC/aapt2" link \
  -o "$BUILD/resources.apk" \
  -I "$TC/android.jar" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  -v \
  "$BUILD/res/compiled.zip" 2>&1 | tail -3

echo "==> 3/6 compile Java (ecj)"
"$JAVA" -jar "$TC/ecj-3.45.0.jar" -source 8 -target 8 -encoding UTF-8 \
  -nowarn \
  -bootclasspath "$TC/android.jar" \
  -classpath "$TC/android.jar" \
  -d "$BUILD/classes" \
  "$ROOT/android/src/com/objectslap/game/MainActivity.java"

echo "==> 4/6 dex (d8)"
CLASSES=$(find "$BUILD/classes" -name '*.class')
"$JAVA" -cp "$TC/d8.jar" com.android.tools.r8.D8 \
  --release --min-api 21 --lib "$TC/android.jar" \
  --output "$BUILD/dex" $CLASSES
ls -la "$BUILD/dex"

echo "==> 5/6 pack assets + dex (+alignment)"
mkdir -p "$BUILD/assets"
cp -r "$ROOT/game/." "$BUILD/assets/"
rm -rf "$BUILD/assets/.DS_Store"
python3 "$ROOT/build/pack_apk.py" "$BUILD/resources.apk" "$BUILD/dex/classes.dex" "$BUILD/assets" "$BUILD/app-unsigned.apk"

echo "==> 6/6 sign (v1+v2+v3)"
"$JAVA" -jar "$TC/apksigner.jar" sign \
  --ks "$TC/debug.keystore" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false \
  --out "$OUT" "$BUILD/app-unsigned.apk"

echo "==> verify"
"$JAVA" -jar "$TC/apksigner.jar" verify --verbose --print-certs "$OUT" 2>&1 | head -12
echo
echo "OK -> $OUT  ($(stat -c%s "$OUT") bytes)"
