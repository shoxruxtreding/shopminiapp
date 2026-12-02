# Nordic Wear — Telegram Mini App (Kiyim-kechak do‘koni MVP)

Telegramning rasmiy `telegram-web-app.js` SDK va `pyTelegramBotAPI` (`KeyboardButton` + `WebAppInfo` + `sendData`) asosida yaratilgan minimalist kiyim-kechak do‘koni.

## Loyiha tuzilmasi

```text
shopminiapp/
├── frontend/
│   ├── index.html      # Mini App sahifasi
│   ├── style.css       # Minimalist UI (#F3F7FC, #FFFFFF, #2563EB, #1E293B)
│   └── app.js          # Katalog, savat, HapticFeedback, MainButton, sendData
├── bot/
│   ├── bot.py          # Telegram bot (/start va web_app_data handleri)
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## 1. Mahalliy kompyuterda (Windows) ishga tushirish

### Frontendni brauzerda ko‘rish
1. PowerShell orqali `frontend/` papkasiga kiring va oddiy HTTP server oching:
   ```powershell
   cd e:\shopminiapp\frontend
   python -m http.server 8080
   ```
2. Brauzerda `http://localhost:8080` ni oching. Oddiy brauzerda test qilinganda pastda zaxira (fallback) tugmasi ko‘rinadi va bosilganda yuboriladigan JSON ma'lumotni ko‘rsatadi.

### Telegram ichida lokal test qilish (ngrok orqali HTTPS)
Telegram Mini App faqat **HTTPS** havolani qabul qiladi:
1. `frontend/` papkasida `python -m http.server 8080` ni ishga tushiring.
2. Boshqa terminalda `ngrok http 8080` buyrug‘ini bajaring va olingan `https://....ngrok-free.app` havolasini nusxalang.

### Botni ishga tushirish
1. `bot/` papkasiga kiring va virtual muhit yarating:
   ```powershell
   cd e:\shopminiapp\bot
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. `.env.example` dan nusxa olib `.env` faylini yarating va `@BotFather` tokeni hamda HTTPS havolani yozing:
   ```env
   BOT_TOKEN=sizning_bot_tokeningiz
   WEB_APP_URL=https://sizning-https-havolangiz
   ```
3. Botni ishga tushiring:
   ```powershell
   python bot.py
   ```

## 2. Internetga joylash (GitHub Pages yoki Vercel)

- **Vercel:** `frontend/` papkasini Vercel’ga ulang (yoki `npx vercel frontend/`). Olingan `https://...vercel.app` havolasini `bot/.env` dagi `WEB_APP_URL` ga qo‘ying.
- **GitHub Pages:** Loyihani GitHub’ga yuklang, **Settings → Pages** bo‘limidan `frontend/` papkasini (yoki `main` branchni) tanlang va berilgan `https://<username>.github.io/<repo>/` havolasini `WEB_APP_URL` ga yozing.
# shopminiapp
