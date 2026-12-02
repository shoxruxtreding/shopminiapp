import html
import json
import os
import threading
from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer

import telebot
from dotenv import load_dotenv
from telebot.types import KeyboardButton, ReplyKeyboardMarkup, WebAppInfo

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
WEB_APP_URL = os.getenv("WEB_APP_URL", "").strip()

if not BOT_TOKEN:
    raise RuntimeError(
        "BOT_TOKEN topilmadi! bot/.env faylini yarating va BOT_TOKEN ni kiriting."
    )

if not WEB_APP_URL or not WEB_APP_URL.startswith("https://"):
    print(
        "⚠️  Ogohlantirish: WEB_APP_URL HTTPS bilan boshlanishi shart "
        "(masalan: https://sizning-sayt.vercel.app)."
    )

bot = telebot.TeleBot(BOT_TOKEN)


def format_uzs(amount: int | float) -> str:
    """Format integer/float amount as '135 000 so‘m'."""
    return f"{int(amount):,}".replace(",", " ") + " so‘m"


@bot.message_handler(commands=["start"])
def handle_start(message):
    first_name = html.escape(message.from_user.first_name or "Mijoz")

    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    web_app_btn = KeyboardButton(
        text="🛍 Do‘konni ochish",
        web_app=WebAppInfo(url=WEB_APP_URL or "https://example.com"),
    )
    markup.add(web_app_btn)

    text = (
        f"Assalomu alaykum, <b>{first_name}</b>! 👋\n\n"
        "<b>Nordic Wear</b> kiyim-kechak do‘koniga xush kelibsiz.\n"
        "Katalogni ko‘rish va buyurtma berish uchun pastdagi "
        "<b>«🛍 Do‘konni ochish»</b> tugmasini bosing."
    )
    bot.send_message(message.chat.id, text, parse_mode="HTML", reply_markup=markup)


@bot.message_handler(content_types=["web_app_data"])
def handle_web_app_data(message):
    raw_data = message.web_app_data.data

    try:
        order = json.loads(raw_data)
    except json.JSONDecodeError:
        bot.send_message(
            message.chat.id,
            "❌ Buyurtma ma'lumotlarini o‘qishda xatolik yuz berdi. Qayta urinib ko‘ring.",
        )
        return

    items = order.get("items", [])
    if not items:
        bot.send_message(message.chat.id, "⚠️ Savat bo‘sh holda yuborildi.")
        return

    customer_name = html.escape(message.from_user.first_name or "Mijoz")
    order_time = datetime.now().strftime("%d.%m.%Y %H:%M")

    lines = [
        "🧾 <b>BUYURTMA CHEKI</b>",
        f"👤 <b>Mijoz:</b> {customer_name}",
        f"🕒 <b>Vaqt:</b> {order_time}",
        "━━━━━━━━━━━━━━━━━━━━",
    ]

    calculated_total = 0
    calculated_qty = 0

    for idx, item in enumerate(items, start=1):
        name = html.escape(str(item.get("name", "Noma'lum mahsulot")))
        size = html.escape(str(item.get("size", "-")))
        qty = int(item.get("qty", 1))
        price = int(item.get("price", 0))
        subtotal = int(item.get("subtotal", price * qty))

        calculated_total += subtotal
        calculated_qty += qty

        lines.append(
            f"{idx}. <b>{name}</b>\n"
            f"   • O‘lcham: <code>{size}</code> | Soni: <b>{qty} ta</b>\n"
            f"   • Narxi: {format_uzs(subtotal)}"
        )

    total_price = int(order.get("total_price", calculated_total))
    total_qty = int(order.get("total_qty", calculated_qty))

    lines.extend(
        [
            "━━━━━━━━━━━━━━━━━━━━",
            f"📦 <b>Jami mahsulotlar:</b> {total_qty} ta",
            f"💳 <b>Jami summa:</b> <b>{format_uzs(total_price)}</b>",
            "",
            "✅ Buyurtmangiz qabul qilindi! Tez orada operator siz bilan bog‘lanadi.",
        ]
    )

    bot.send_message(message.chat.id, "\n".join(lines), parse_mode="HTML")


class _HealthHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"Bot is running")

    def do_HEAD(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()

    def log_message(self, format, *args):
        # Suppress noisy HTTP health-check logs
        pass


def start_health_server():
    """Start a lightweight HTTP server if PORT is provided by a cloud host."""
    port = os.getenv("PORT")
    if not port:
        return
    server = HTTPServer(("0.0.0.0", int(port)), _HealthHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"🌐 Health-check server {port}-portda ishga tushdi.")


if __name__ == "__main__":
    start_health_server()
    print("🤖 Bot ishga tushdi (polling)...")
    bot.infinity_polling(skip_pending=True)
