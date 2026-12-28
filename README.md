# Galaxy OS 26.12.1

Исходный код Galaxy OS 26.12.1 — операционной системы в стиле macOS: веб-рабочего
стола, набора для установки на Linux и сайта с демонстрацией.

## Что в репозитории

| Папка | Что это |
| --- | --- |
| [`galaxy-os/`](galaxy-os/README.md) | Веб-рабочий стол в стиле macOS: мастер первого запуска, экран входа, меню-бар, док, Launchpad, Пункт управления и 8 приложений. HTML, CSS и JavaScript без внешних ресурсов. |
| [`linux-kit/`](linux-kit/README.md) | Скрипты, которые превращают Ubuntu/Debian с GNOME в Galaxy OS: полноэкранный веб-рабочий стол после загрузки, имя системы «Galaxy OS 26.12.1». |
| [`galaxy-site/`](galaxy-site/index.html) | Сайт-визитка с анимированной демонстрацией и ссылкой на загрузочный образ. |
| [`galaxy-mobile/`](galaxy-mobile/README.md) | GalaxyOS Mobile 26.12.1 для телефонов и планшетов: PWA-версия рабочего стола, Android-оболочка (APK) и живой образ для виртуальной машины. Инструкции и предупреждения — в README папки. |

## Быстрый старт

- **Посмотреть рабочий стол:** откройте `galaxy-os/index.html` в браузере.
- **Посмотреть сайт:** откройте `galaxy-site/index.html` в браузере.
- **Поставить на Linux:** `sudo ./linux-kit/install.sh` (подробности и откат —
  в [`linux-kit/README.md`](linux-kit/README.md)).
- **Загружаемый образ** `Galaxy-OS-26.12.1.iso` (326 МБ) собран из этих исходников
  и лежит в релизе: <https://github.com/Maxim-Metal-Cat/galaxy-os/releases/download/v26.12.1/Galaxy-OS-26.12.1.iso>
  (зеркало: <https://gofile.io/d/U1KObTTF>)
  MD5 `5d8ddf7689c842d63d696087de8b38d5`,
  SHA-256 `ce95b78547012dddee7f6f7aeaf8741375884a0c6c8d5800331f144e8669fedb`.
  Сам образ в репозиторий не входит.
- **GalaxyOS Mobile 26.12.1:** откройте `galaxy-mobile/index.html` или скачайте из релиза
  APK <https://github.com/Maxim-Metal-Cat/galaxy-os/releases/download/v26.12/GalaxyOS-Mobile-26.12.apk>
  (270 КБ) и образ для виртуалки
  <https://github.com/Maxim-Metal-Cat/galaxy-os/releases/download/v26.12/GalaxyOS-Mobile-26.12.iso>
  (325 МБ, MD5 `67a10744c118c4d90104e185ef9d4f1d`); тот же APK лежит в репозитории —
  `galaxy-mobile/build/GalaxyOS-Mobile-26.12.apk`, сам ISO в git не входит. Как
  поставить и чего остерегаться — в [`galaxy-mobile/README.md`](galaxy-mobile/README.md).

## Честно о системе

Galaxy OS 26.12.1 — не отдельный дистрибутив Linux и не macOS. Ядро и драйверы
остаются линуксовыми, а интерфейс — веб-страница, нарисованная по мотивам
macOS. macOS закрыта, поэтому «точь-в-точь» здесь про внешний вид и поведение.

## Лицензия

Код открыт для изучения и личного использования.
