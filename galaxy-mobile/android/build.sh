#!/usr/bin/env bash
# Сборка GalaxyOS-Mobile-26.12.apk без Gradle и без интернета (нужны Android SDK build-tools 34 + JDK 17).
# Результат: galaxy-mobile/build/GalaxyOS-Mobile-26.12.apk
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-/opt/android-sdk}"
BT="$SDK/build-tools/34.0.0"
AJ="$SDK/platforms/android-34/android.jar"
if [ -z "${JAVA_HOME:-}" ]; then JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"; fi
export PATH="$JAVA_HOME/bin:$PATH"
KS="${GALAXYOS_KEYSTORE:-$HOME/.cache/galaxyos-release.jks}"
KSPASS="${GALAXYOS_KS_PASS:-galaxyos2026}"
OUT="$ROOT/build"
VCODE=2612
VNAME="26.12"

rm -rf "$OUT" "$HERE/assets"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$HERE/assets"
cp -r "$ROOT/index.html" "$ROOT/css" "$ROOT/js" "$ROOT/assets" "$ROOT/manifest.webmanifest" "$ROOT/sw.js" "$HERE/assets/"

"$BT/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$AJ" --manifest "$HERE/AndroidManifest.xml" \
  -A "$HERE/assets" --java "$OUT/gen" --version-code "$VCODE" --version-name "$VNAME" "$OUT/res.zip"

find "$HERE/src" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
"$JAVA_HOME/bin/javac" -source 8 -target 8 -Xlint:-options -bootclasspath "$AJ" -d "$OUT/classes" @"$OUT/sources.txt"
"$BT/d8" --release --lib "$AJ" --min-api 24 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q -X "$OUT/base.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/base.apk" "$OUT/aligned.apk"

if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias galaxyos -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KSPASS" -keypass "$KSPASS" -dname "CN=GalaxyOS Mobile, O=GalaxyOS, C=RU" >/dev/null
fi
"$BT/apksigner" sign --ks "$KS" --ks-key-alias galaxyos --ks-pass "pass:$KSPASS" --key-pass "pass:$KSPASS" \
  --min-sdk-version 24 --out "$OUT/GalaxyOS-Mobile-26.12.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/GalaxyOS-Mobile-26.12.apk" | head -5
ls -l "$OUT/GalaxyOS-Mobile-26.12.apk"
