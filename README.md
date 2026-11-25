# Grand Stay Hotel

Учебный сайт бронирования отелей Казахстана: интерактивная карта, каталог отелей, регистрация и вход, бронирование, API на FastAPI и база PostgreSQL.

## Запуск на Windows

Для локального запуска понадобятся Python 3.10 или новее, PostgreSQL и Git. Установите PostgreSQL вместе с pgAdmin и запомните пароль пользователя `postgres`.

### 1. Скачайте проект

Пока изменения находятся в открытом PR, клонируйте ветку проекта:

```powershell
git clone --branch sylifa-hotel-project-import https://github.com/SYLIFA/Booking-Hotel.git
cd Booking-Hotel
```

Либо на странице репозитория выберите ветку `sylifa-hotel-project-import` и скачайте ZIP именно этой ветки. После слияния PR можно будет скачивать основную ветку `main`.

### 2. Создайте и заполните базу данных

1. Откройте pgAdmin и подключитесь к локальному серверу PostgreSQL.
2. Создайте базу с именем `grandstay_db`.
3. Выберите `grandstay_db`, откройте Query Tool, вставьте содержимое файла `BACKEND/schema.sql` и выполните запрос.

Схема создаёт таблицы, начальные категории номеров и номера.

### 3. Установите зависимости Python

Откройте PowerShell или терминал VS Code в папке проекта и выполните:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r BACKEND\requirements.txt
```

Если PowerShell запрещает активацию окружения, разрешите её только для текущего окна и повторите команду активации:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

### 4. Запустите API

В этом же окне укажите пароль PostgreSQL и создайте секрет для подписи сессий:

```powershell
$env:DATABASE_URL = "postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/grandstay_db"
$env:JWT_SECRET = python -c "import secrets; print(secrets.token_urlsafe(48))"
python BACKEND\main.py
```

Не публикуйте свой пароль и секрет. Оставьте это окно открытым: в нём работает API на порту 8000. При успешном запуске документация API доступна по адресу <http://127.0.0.1:8000/docs>.

### 5. Запустите сайт

Откройте **второе** окно PowerShell в корневой папке проекта и запустите статический сервер:

```powershell
python -m http.server 8080
```

Оставьте и это окно открытым и откройте в браузере <http://127.0.0.1:8080/>.

Оба сервера и PostgreSQL должны работать одновременно. Чтобы остановить сервер, нажмите `Ctrl+C` в соответствующем окне.

### Демо-аккаунты

- Персонал: `s_abikhanov@kbtu.kz` / `Admin123!`
- Гость: `guest@example.com` / `Guest123!`

API проверяет и создаёт эти демо-аккаунты при старте. Используйте их только для демонстрации проекта.

## Если что-то не запускается

- Убедитесь, что служба PostgreSQL запущена, база `grandstay_db` создана, а файл `BACKEND/schema.sql` выполнен.
- Если API сообщает об отсутствующих настройках, задайте `DATABASE_URL` и `JWT_SECRET` в том же окне, где запускаете `python BACKEND\main.py`.
- Если сайт не открывается, проверьте, что второй сервер работает, и используйте `http://127.0.0.1:8080/`, а не открывайте `index.html` напрямую через проводник.
- Если порт занят, закройте другой локальный сервер или замените порт в команде запуска и адресе браузера.

## Страницы и файлы проекта

- `index.html`: главная страница, поиск и интерактивная карта Казахстана.
- `booking.html`: форма бронирования.
- `bookings.html`: бронирования гостя.
- `login.html`: вход и регистрация.
- `staff.html`: панель персонала.
- `docs.html` и `docs/`: документация проекта.
- `BACKEND/main.py`: FastAPI API.
- `BACKEND/schema.sql`: схема PostgreSQL и начальные данные.
- `css/`, `js/`, `assets/`: стили, логика сайта и изображения.
