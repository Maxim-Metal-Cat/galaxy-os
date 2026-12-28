#!/usr/bin/env bash
# Сборка GalaxyOS-Mobile-26.12.iso из настольного образа Galaxy-OS-26.12.iso.
# Нужны: xorriso (с osirrox), squashfs-tools (unsquashfs, mksquashfs), isohdpfx.bin из syslinux,
# около 2,5 ГБ свободного места.
# Использование: bash galaxy-mobile/iso/build.sh /путь/Galaxy-OS-26.12.iso [выходной.iso]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
MOB="$(cd "$HERE/.." && pwd)"
DESKTOP="${1:?укажите путь к Galaxy-OS-26.12.iso}"
OUT="${2:-$(cd "$MOB/.." && pwd)/GalaxyOS-Mobile-26.12.iso}"
ISOHDPFX="${ISOHDPFX:-$(ls /usr/lib/ISOLINUX/isohdpfx.bin /usr/lib/syslinux/mbr/isohdpfx.bin /usr/share/syslinux/isohdpfx.bin 2>/dev/null | head -1)}"
[ -n "$ISOHDPFX" ] || { echo "не найден isohdpfx.bin (пакет syslinux / isolinux)"; exit 1; }
WORK="$(mktemp -d "${TMPDIR:-/tmp}/galaxy-mobile-iso.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT

echo "==> распаковываю настольный образ"
mkdir -p "$WORK/desk"
xorriso -osirrox on -indev "$DESKTOP" -extract / "$WORK/desk" >/dev/null 2>&1
chmod -R u+w "$WORK/desk"
echo "==> распаковываю rootfs"
unsquashfs -d "$WORK/rootfs" "$WORK/desk/galaxy/rootfs.squashfs" >/dev/null

echo "==> добавляю GalaxyOS Mobile"
rm -rf "$WORK/rootfs/opt/galaxy-mobile"
mkdir -p "$WORK/rootfs/opt/galaxy-mobile"
cp -r "$MOB/index.html" "$MOB/css" "$MOB/js" "$MOB/assets" "$MOB/manifest.webmanifest" "$MOB/sw.js" "$WORK/rootfs/opt/galaxy-mobile/"
install -m 0755 "$HERE/galaxy-init" "$WORK/rootfs/sbin/galaxy-init"

echo "==> сжимаю rootfs (xz, это занимает несколько минут)"
mksquashfs "$WORK/rootfs" "$WORK/rootfs.squashfs" -comp xz -b 262144 -all-root -noappend -processors 2

echo "==> собираю ISO"
mkdir -p "$WORK/iso/galaxy" "$WORK/iso/isolinux" "$WORK/iso/boot"
cp "$WORK/desk/boot/vmlinuz" "$WORK/desk/boot/initrd.gz" "$WORK/iso/boot/"
cp "$WORK/desk/isolinux/isolinux.bin" "$WORK/desk/isolinux/ldlinux.c32" "$WORK/desk/isolinux/menu.c32" "$WORK/desk/isolinux/libcom32.c32" "$WORK/desk/isolinux/libutil.c32" "$WORK/iso/isolinux/"
cp "$HERE/isolinux.cfg" "$WORK/iso/isolinux/isolinux.cfg"
cp "$HERE/README.txt" "$WORK/iso/README.txt"
mv "$WORK/rootfs.squashfs" "$WORK/iso/galaxy/rootfs.squashfs"
xorriso -as mkisofs -o "$OUT" \
  -V GALAXYOSMOB2612 -r -J -joliet-long \
  -isohybrid-mbr "$ISOHDPFX" \
  -b isolinux/isolinux.bin -c isolinux/boot.cat \
  -no-emul-boot -boot-load-size 4 -boot-info-table \
  "$WORK/iso" >/dev/null 2>&1
ls -l "$OUT"
