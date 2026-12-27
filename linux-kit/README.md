# Galaxy OS 26.12 на настоящем Linux

Galaxy OS 26.12 — это веб-рабочий стол в стиле macOS (`../galaxy-os`), который
запускается поверх обычного Linux. Этот набор (`linux-kit`) превращает
Ubuntu/Debian с GNOME в «Galaxy OS»: после загрузки сразу открывается
полноэкранный рабочий стол, а система представляется как Galaxy OS 26.12.

> Честно: это не отдельный дистрибутив и не macOS. Ядро и драйверы остаются
> линуксовыми (GNOME + Chromium в режиме киоска), а интерфейс — веб-страница,
> нарисованная «по мотивам» macOS. Код macOS закрыт, его нельзя легально
> скопировать, поэтому «точь-в-точь» — это про внешний вид и поведение.

## Что нужно

- Ubuntu 22.04+ / 24.04+ или Debian 12+ с GNOME и GDM (X11 или Wayland).
- Права `sudo`, интернет для установки `chromium` и `python3` (если их нет).
- Рабочая сеть не требуется — всё лежит локально, внешние ресурсы не грузятся.

## Установка

Скопируйте папку проекта на Linux-машину и выполните:

```bash
cd galaxy-os-project
sudo ./linux-kit/install.sh            # для текущего пользователя (SUDO_USER)
sudo ./linux-kit/install.sh --user alice   # киоск для пользователя alice
```

Сначала можно посмотреть план без изменений:

```bash
./linux-kit/install.sh --dry-run
```

Что делает скрипт:

| Шаг | Что происходит |
|-----|----------------|
| 1 | Ставит `chromium` и `python3` через `apt`, если их нет |
| 2 | Копирует веб-рабочий стол в `/opt/galaxy-os` |
| 3 | Кладёт запускалку `/usr/local/bin/galaxy-session` |
| 4 | Добавляет пункт меню «Galaxy OS 26.12» и автозапуск киоска в GNOME (`/etc/xdg/autostart/galaxy-os-kiosk.desktop`) |
| 5 | Включает автологин в GDM для выбранного пользователя (`/etc/gdm3/custom.conf`, копия — `custom.conf.galaxy-os.bak`) |
| 6 | Меняет название в `/etc/os-release` и `/etc/issue` (копия — `/etc/os-release.galaxy-os.bak`) |

После установки перезагрузите компьютер. Войдя в систему, вы увидите экран
блокировки Galaxy OS (кнопка «Войти»), а за ним рабочий стол с меню-баром,
доком, Пунктом управления, Launchpad и приложениями.

## Как выйти из киоска

- `Ctrl+Alt+F3` — перейти в консоль (логин обычный), дальше `sudo systemctl restart gdm`.
- Или удалите/переименуйте `/etc/xdg/autostart/galaxy-os-kiosk.desktop` — тогда
  после входа откроется обычный GNOME, а Galaxy OS останется в меню приложений.
- Автологин отключается строкой `AutomaticLoginEnable=false` в
  `/etc/gdm3/custom.conf`.

## Удаление

```bash
sudo ./linux-kit/install.sh --uninstall
```

Скрипт удалит `/opt/galaxy-os`, запускалку, пункты меню и автозапуск, вернёт
исходный `/etc/os-release` и уберёт строки автологина из `custom.conf`.
Вернуть GNOME совсем (если он не запускался из-за киоска) — перезагрузка.

## Запуск без установки (портативно)

```bash
GALAXY_ROOT=./galaxy-os ./linux-kit/galaxy-session.sh
```

Скрипт поднимает локальный сервер на `127.0.0.1:8787` и открывает Chromium в
режиме киоска. Порог и папку можно задать переменными `GALAXY_PORT` и
`GALAXY_ROOT`, браузер — `GALAXY_BROWSER`. Без киоска просто откройте
`galaxy-os/index.html` в любом браузере или выполните
`python3 -m http.server 8787 --directory galaxy-os`.

## Другие дистрибутивы (Fedora, Arch, …)

Автоустановщик рассчитан на `apt` + GNOME. На других системах установите
`chromium` и `python3`, затем вручную:

```bash
sudo mkdir -p /opt/galaxy-os && sudo cp -r galaxy-os/. /opt/galaxy-os/
sudo install -m 0755 linux-kit/galaxy-session.sh /usr/local/bin/galaxy-session
# добавьте galaxy-os.desktop в ~/.config/autostart (или /etc/xdg/autostart)
# с Exec=/usr/local/bin/galaxy-session
```

## Ограничения

- Внешний вид — веб-страница: системные приложения GNOME (Nautilus, Терминал
  GNOME и т. п.) за киоском недоступны, пока он открыт.
- В браузерном киоске нет настоящего управления питанием: «Выключить» в меню
  Galaxy показывает экран выключения (кнопка питания перезапускает страницу), а
  «Перезагрузить» просто перезагружает страницу. Настоящие `poweroff`/`reboot`
  браузер вызвать не может.
- «Об этом Galaxy» показывает размер окна и язык браузера, а не реальное железо.
- Автологин включается только для GDM (`/etc/gdm3/custom.conf`); для SDDM/LightDM
  настройте автовход вручную.
- Проверено в этом репозитории: синтаксис скриптов и запуск `galaxy-session.sh`
  с локальным сервером (Chromium в киоске), а сам веб-рабочий стол — в
  headless Chromium на 1440×900, 390×844 и 360×740. Установка на живую
  GNOME-машину здесь не запускалась (в облачной среде нет GNOME и root).
