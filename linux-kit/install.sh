#!/usr/bin/env bash
# Galaxy OS 26.12 — установка поверх Ubuntu/Debian с GNOME.
#
# Что делает:
#   1. ставит Chromium и python3 (если их нет);
#   2. копирует веб-рабочий стол в /opt/galaxy-os;
#   3. создаёт сессию «Galaxy OS» (полноэкранный киоск) и пункт меню;
#   4. включает автологин в GDM, чтобы после загрузки сразу открывался Galaxy OS;
#   5. меняет название системы в /etc/os-release (с резервной копией).
#
# Использование:
#   sudo ./install.sh                 — установить для текущего пользователя (SUDO_USER)
#   sudo ./install.sh --user alice    — установить киоск для пользователя alice
#   sudo ./install.sh --no-autologin  — не включать автологин (GNOME останется обычным)
#   sudo ./install.sh --uninstall     — вернуть систему как было
#   ./install.sh --dry-run            — только показать, что будет сделано
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_ROOT="$(cd "$HERE/.." && pwd)/galaxy-os"
DEST_ROOT="/opt/galaxy-os"
UNIT=/usr/local/bin/galaxy-session
AUTOSTART_DIR="/etc/xdg/autostart"
OS_RELEASE_BAK="/etc/os-release.galaxy-os.bak"
GREETER=/etc/gdm3/custom.conf

MODE=install
DRY=0
AUTOLOGIN=1
TARGET_USER="${SUDO_USER:-$(id -un)}"

log()  { printf '\033[1;36m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[ошибка]\033[0m %s\n' "$*" >&2; exit 1; }
run()  { if [ "$DRY" = 1 ]; then printf '  + %s\n' "$*"; else "$@"; fi; }
run_sh() { if [ "$DRY" = 1 ]; then printf '  + %s\n' "$*"; else bash -c "$*"; fi; }

usage() { sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; }

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run|-n) DRY=1 ;;
    --uninstall) MODE=uninstall ;;
    --no-autologin) AUTOLOGIN=0 ;;
    --user) [ $# -ge 2 ] || die "--user требует имя"; TARGET_USER="$2"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) die "неизвестный аргумент: $1 (см. --help)" ;;
  esac
  shift
done

if [ "$DRY" = 0 ] && [ "$(id -u)" != 0 ]; then
  die "запустите через sudo: sudo $0 $*"
fi

if [ "$MODE" = uninstall ]; then
  log "Удаляем Galaxy OS"
  run rm -rf "$DEST_ROOT"
  run rm -f "$UNIT" "$AUTOSTART_DIR/galaxy-os-kiosk.desktop" /usr/share/applications/galaxy-os.desktop
  run rm -f /etc/chromium/policies/managed/galaxy.json
  if [ -f "$OS_RELEASE_BAK" ]; then run mv -f "$OS_RELEASE_BAK" /etc/os-release; fi
  if [ -f "$GREETER" ] && grep -q '^# galaxy-os' "$GREETER" 2>/dev/null; then
    run_sh "sed -i '/^# galaxy-os/d' '$GREETER'"
  fi
  log "Готово. Система вернётся к обычному GNOME после перезагрузки."
  exit 0
fi

# --- проверки окружения -----------------------------------------------------
[ -d "$SRC_ROOT" ] && [ -f "$SRC_ROOT/index.html" ] || die "не найдена папка galaxy-os рядом со скриптом ($SRC_ROOT)"
command -v apt-get >/dev/null 2>&1 || die "нужен apt (Ubuntu/Debian). На Fedora/Arch поставьте Chromium и скопируйте galaxy-os вручную — см. README."
id "$TARGET_USER" >/dev/null 2>&1 || die "пользователь '$TARGET_USER' не существует"

missing=""
for c in python3 chromium chromium-browser google-chrome google-chrome-stable; do command -v "$c" >/dev/null 2>&1 && { missing=""; break; }; missing="$missing $c"; done
if [ -n "$missing" ]; then
  log "Устанавливаем Chromium и python3"
  run_sh "DEBIAN_FRONTEND=noninteractive apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y chromium python3 || DEBIAN_FRONTEND=noninteractive apt-get install -y chromium-browser python3"
fi

# --- файлы ------------------------------------------------------------------
log "Копируем рабочий стол в $DEST_ROOT"
run rm -rf "$DEST_ROOT"
run mkdir -p "$DEST_ROOT"
run cp -r "$SRC_ROOT/." "$DEST_ROOT/"
run chown -R root:root "$DEST_ROOT"
run chmod -R a+rX "$DEST_ROOT"

log "Ставим запускалку $UNIT"
run install -m 0755 "$HERE/galaxy-session.sh" "$UNIT"

log "Отключаем в Chromium окно «Сохранить пароль?»"
run mkdir -p /etc/chromium/policies/managed
run_sh "printf '%s\n' '{\"PasswordManagerEnabled\": false, \"AutofillCreditCardEnabled\": false}' > /etc/chromium/policies/managed/galaxy.json"
run chmod 644 /etc/chromium/policies/managed/galaxy.json

log "Создаём пункт меню и автозапуск"
run_sh "cat > /usr/share/applications/galaxy-os.desktop <<'EOF'
[Desktop Entry]
Type=Application
Name=Galaxy OS 26.12
Comment=Рабочий стол Galaxy OS в полноэкранном режиме
Exec='$UNIT'
Icon=computer
Terminal=false
Categories=System;
EOF"
run_sh "cat > '$AUTOSTART_DIR/galaxy-os-kiosk.desktop' <<'EOF'
[Desktop Entry]
Type=Application
Name=Galaxy OS 26.12 (киоск)
Exec='$UNIT'
OnlyShowIn=GNOME;
X-GNOME-Autostart-enabled=true
X-GNOME-Autostart-Delay=3
NoDisplay=true
EOF"

# --- брендинг ---------------------------------------------------------------
if [ ! -f "$OS_RELEASE_BAK" ]; then
  log "Меняем название системы (резервная копия: $OS_RELEASE_BAK)"
  run cp -a /etc/os-release "$OS_RELEASE_BAK"
fi
if [ "$DRY" = 1 ]; then
  echo "  + записать /etc/os-release: NAME=\"Galaxy OS\", VERSION=\"26.12\", PRETTY_NAME=\"Galaxy OS 26.12 (на базе Linux)\""
else
  base="$(. /etc/os-release 2>/dev/null; printf '%s' "${NAME:-Linux}")"
  tmp="$(mktemp)"
  dated="$(date +%Y-%m-%dT%H:%M:%S%z)"
  {
    echo 'NAME="Galaxy OS"'
    echo 'VERSION="26.12"'
    echo 'VERSION_ID="26.12"'
    echo 'VERSION_CODENAME="galaxy"'
    echo "PRETTY_NAME=\"Galaxy OS 26.12 (на базе $base)\""
    echo 'ID=galaxy'
    echo "ID_LIKE=$(. /etc/os-release 2>/dev/null; printf '%s' "${ID:-debian}")"
    echo "BUILD_DATE=\"$dated\""
  } > "$tmp"
  cat "$tmp" > /etc/os-release
  rm -f "$tmp"
fi
if [ "$DRY" = 1 ]; then echo '  + printf '"'"'Galaxy OS 26.12 \\n \\l\\n'"'"' > /etc/issue'; else printf 'Galaxy OS 26.12 \\n \\l\\n' > /etc/issue; fi

# --- автологин и обои GNOME -------------------------------------------------
if [ "$AUTOLOGIN" = 1 ]; then
  log "Включаем автологин для $TARGET_USER (GDM)"
  if [ "$DRY" = 1 ]; then
    echo "  + $GREETER: AutomaticLoginEnable=true, AutomaticLogin=$TARGET_USER"
  elif [ -f "$GREETER" ]; then
    cp -a "$GREETER" "$GREETER.galaxy-os.bak"
    python3 - "$GREETER" "$TARGET_USER" <<'PY'
import re, sys
path, user = sys.argv[1], sys.argv[2]
text = open(path, encoding='utf-8').read()
text = re.sub(r'(?m)^#?\s*AutomaticLoginEnable\s*=.*$', '', text)
text = re.sub(r'(?m)^#?\s*AutomaticLogin\s*=.*$', '', text)
if '[daemon]' in text:
    text = text.replace('[daemon]', f'[daemon]\n# galaxy-os\nAutomaticLoginEnable=true\nAutomaticLogin={user}', 1)
else:
    text += f'\n[daemon]\n# galaxy-os\nAutomaticLoginEnable=true\nAutomaticLogin={user}\n'
open(path, 'w', encoding='utf-8').write(text)
PY
  else
    warn "$GREETER не найден — автологин пропущен (возможно, используется другой дисплейный менеджер)"
  fi
else
  warn "Автологин не включён: после входа в GNOME нажмите «Galaxy OS 26.12» в списке приложений."
fi

log "Готово!"
cat <<EOF

  Galaxy OS 26.12 установлена.
  • Перезагрузите компьютер — после входа откроется полноэкранный рабочий стол Galaxy OS.
  • Выход из киоска: Ctrl+Alt+F3 (консоль) или замените строку Exec в
    $AUTOSTART_DIR/galaxy-os-kiosk.desktop.
  • Вернуть систему: sudo ./linux-kit/install.sh --uninstall
EOF
