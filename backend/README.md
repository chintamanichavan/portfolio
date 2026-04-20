# Portfolio Chat Backend

FastAPI server that proxies the chat widget to your local Ollama instance.

## Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit if needed
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Health check: http://localhost:8000/health

## Production (systemd)

```ini
# /etc/systemd/system/portfolio-chat.service
[Unit]
Description=Portfolio Chat API
After=network.target ollama.service

[Service]
WorkingDirectory=/path/to/portfolio/backend
ExecStart=/path/to/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always
EnvironmentFile=/path/to/portfolio/backend/.env

[Install]
WantedBy=multi-user.target
```

## Nginx proxy snippet

Add this inside your existing server block so the API lives on the same domain (no CORS):

```nginx
location /api/ {
    proxy_pass         http://127.0.0.1:8000;
    proxy_set_header   Host $host;
    proxy_buffering    off;          # required for SSE streaming
    proxy_cache        off;
    proxy_read_timeout 120s;
    add_header         X-Accel-Buffering no;
}
```

Then set in your `.env` (frontend):
```
VITE_CHAT_API_URL=   # leave empty — the widget will use /api (same domain)
```
