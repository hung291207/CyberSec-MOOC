# Webshop cybersecurity project

## Source and reuse

I reused my own WebShop Course Project (`webshop-project`) from Web Technologies 2026.

The app uses Django REST Framework, React, and SQLite. You can create an account, sign in, and post listings. Anyone can browse listings.

Security review reference: [OWASP Top 10 (2021)](https://top10.owasp.org/2021/).

## Run locally

Install Python 3.12 or 3.13 and Node.js 22.x (22.12 or later). Run the backend and frontend in separate terminals.

### Backend

Windows PowerShell:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver
```

Use `py -3.12` if you installed Python 3.12.

macOS or Linux:

```sh
cd backend
python3.13 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
./.venv/bin/python manage.py migrate
./.venv/bin/python manage.py runserver
```

Use `python3.12` if you installed Python 3.12. Migrations create the local SQLite database. It starts with no accounts or listings.

### Frontend

From the repository root in a second terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open the [Django landing page](http://localhost:8000/) and choose **Open the shop**. The frontend runs at [localhost:5173](http://localhost:5173/). Sign up with test data, log in, then use **Add item** on the shop page.

If port 8000 is unavailable, append `18000` to the backend's `runserver` command. Add `VITE_API_URL=http://localhost:18000/api` to `frontend/.env.local` before starting Vite, then open the [landing page on port 18000](http://localhost:18000/).

## Review notes

See [REPORT.md](REPORT.md) for the draft and the status of the evidence.
