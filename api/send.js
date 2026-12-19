export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ error: "Telegram не настроен: проверьте переменные Vercel." });

  const { nickname, name, age, server, about, time, reason, why, discord } = req.body || {};
  const fields = [nickname, name, age, server, about, time, reason, why, discord];
  if (fields.some(v => typeof v !== "string" || !v.trim())) return res.status(400).json({ error: "Заполните все поля анкеты." });
  if (nickname.length > 100 || name.length > 100 || server.length > 150 || about.length > 3000 || time.length > 200 || reason.length > 3000 || why.length > 3000 || discord.length > 150 || age.length > 2)
    return res.status(400).json({ error: "Одно из полей слишком длинное или заполнено неверно." });

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const message = [
    "👑 <b>НОВОЕ ЗАЯВЛЕНИЕ — ПРАВИТЕЛЬ СЕРВЕРА</b>", "",
    `🎮 <b>Никнейм:</b> ${esc(nickname)}`,
    `👤 <b>Имя:</b> ${esc(name)}`,
    `🎂 <b>Возраст:</b> ${esc(age)}`,
    `🌍 <b>Сервер:</b> ${esc(server)}`, "",
    `📝 <b>О себе:</b>\n${esc(about)}`, "",
    `⏳ <b>Время для сервера:</b> ${esc(time)}`, "",
    `👑 <b>Почему хочет стать императором:</b>\n${esc(reason)}`, "",
    `⭐ <b>Почему стоит взять:</b>\n${esc(why)}`, "",
    `💬 <b>Discord:</b> ${esc(discord)}`
  ].join("\n");

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML" })
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) return res.status(502).json({ error: "Telegram не принял сообщение. Проверьте токен и chat ID." });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Не удалось соединиться с Telegram." });
  }
}
