import "dotenv/config";
import { Telegraf, Markup, session } from "telegraf";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from "axios";

// --- ⚙️ CONFIGURATION ---
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const bot = new Telegraf<any>(process.env.BOT_TOKEN!);

// Helper to escape MarkdownV2 special characters (Crucial for 2026 styling)
const esc = (text: string | number) => 
  String(text).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');

// --- 🧠 AI ENGINE (GEMINI 3.1) ---
async function parseWithAI(input: string | Buffer, isVoice: boolean = false) {
  const model = genAI.getGenerativeModel({ 
    model: "gemini-3.1-flash-lite-preview",
    generationConfig: { responseMimeType: "application/json" } 
  });

  const prompt = `Extract financial data. Return JSON ONLY: {"amount": number, "type": "income"|"expense", "category": "string", "note": "string"}`;
  
  try {
    let result;
    if (isVoice && Buffer.isBuffer(input)) {
      result = await model.generateContent([
        { text: prompt },
        { inlineData: { data: input.toString("base64"), mimeType: "audio/ogg" } }
      ]);
    } else {
      result = await model.generateContent(input as string);
    }
    return JSON.parse(result.response.text());
  } catch (err: any) {
    console.error("AI Error:", err.message);
    return null;
  }
}

// --- 🛠️ STYLISH UI HELPERS ---
const mainMenu = () => Markup.keyboard([
  ["📊 Financial Report"],
  ["🗑️ Undo Last Transaction"]
]).resize();

async function processTransaction(ctx: any, res: any, statusMsgId: number) {
  if (!res || !res.amount) {
    return ctx.telegram.editMessageText(
      ctx.chat.id, 
      statusMsgId, 
      undefined, 
      "❓ *I'm not sure I caught that\\.*\nTry saying: _'Lunch 15 dollars'_", 
      { parse_mode: "MarkdownV2" }
    );
  }

  try {
    const { error } = await supabase.from("transactions").insert({
      amount: res.amount,
      type: res.type,
      category: res.category,
      note: res.note,
      created_at: new Date().toISOString()
    });

    if (error) throw error;

    const isInc = res.type === "income";
    const header = isInc ? "💰 *INCOME ADDED*" : "💸 *EXPENSE RECORDED*";
    
    const message = 
      `${header}\n` +
      `⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯\n` +
      `💵 *Amount:* \`$${esc(res.amount.toLocaleString())}\`\n` +
      `🏷️ *Category:* ${esc(res.category)}\n` +
      `📝 *Note:* _${esc(res.note || "No notes")}_\n` +
      `⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯\n` +
      `✨ _Database updated successfully\\._`;

    await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, undefined, message, { parse_mode: "MarkdownV2" });
  } catch (e) {
    ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, undefined, "❌ *Database Error*\\.", { parse_mode: "MarkdownV2" });
  }
}

// --- 🤖 BOT HANDLERS ---
bot.use(session());

bot.start((ctx) => ctx.reply(
  `✨ *Welcome to FinanceAI 2026*\n\n` +
  `Send text or voice to track your money\\.\n\n` +
  `💡 *Examples:*\n` +
  `• "Got 5000 salary"\n` +
  `• "Spent 12 on Starbucks"\n` +
  `• Or send a 🎤 voice message\\!`, 
  { parse_mode: "MarkdownV2", ...mainMenu() }
));

// 1. BUTTON COMMANDS (HEARS) - Must come before general text listener
bot.hears("📊 Financial Report", async (ctx) => {
  const { data } = await supabase.from("transactions").select("*");
  const stats = (data || []).reduce((acc, t) => {
    const v = Number(t.amount) || 0;
    t.type === "income" ? acc.inc += v : acc.exp += v;
    return acc;
  }, { inc: 0, exp: 0 });

  const net = stats.inc - stats.exp;

  return ctx.reply(
    `📊 *MONTHLY SUMMARY*\n` +
    `⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯\n` +
    `📈 *Income:* \`$${esc(stats.inc.toLocaleString())}\`\n` +
    `📉 *Expenses:* \`$${esc(stats.exp.toLocaleString())}\`\n` +
    `⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯\n` +
    `💰 *Net Cash:* \`$${esc(net.toLocaleString())}\` ${net >= 0 ? "🟢" : "🔴"}`,
    { parse_mode: "MarkdownV2" }
  );
});

bot.hears("🗑️ Undo Last Transaction", async (ctx) => {
  const { data: last } = await supabase.from("transactions").select("*").order("created_at", { ascending: false }).limit(1).single();
  if (last) {
    await supabase.from("transactions").delete().eq("id", last.id);
    return ctx.reply(`🗑️ *Successfully Deleted:*\n_$${esc(last.amount)} for ${esc(last.category)}_`, { parse_mode: "MarkdownV2" });
  }
  return ctx.reply("❌ _No transactions found to delete\\._", { parse_mode: "MarkdownV2" });
});

// 2. VOICE LISTENER
bot.on("voice", async (ctx) => {
  const status = await ctx.reply("🎧 _Listening\\.\\.\\._", { parse_mode: "MarkdownV2" });
  try {
    const fileLink = await ctx.telegram.getFileLink(ctx.message.voice.file_id);
    const response = await axios.get(fileLink.href, { responseType: "arraybuffer" });
    const res = await parseWithAI(Buffer.from(response.data), true);
    await processTransaction(ctx, res, status.message_id);
  } catch (err) {
    ctx.telegram.editMessageText(ctx.chat.id, status.message_id, undefined, "⚠️ _Voice failed\\._", { parse_mode: "MarkdownV2" });
  }
});

// 3. TEXT LISTENER (AI PARSING)
bot.on("text", async (ctx) => {
  const text = ctx.message.text;

  // IMPORTANT: Ignore text if it matches a button command
  if (text === "📊 Financial Report" || text === "🗑️ Undo Last Transaction") return;

  const status = await ctx.reply("🤖 _Thinking\\.\\.\\._", { parse_mode: "MarkdownV2" });
  try {
    const res = await parseWithAI(text);
    await processTransaction(ctx, res, status.message_id);
  } catch (err) {
    ctx.telegram.editMessageText(ctx.chat.id, status.message_id, undefined, "❌ _AI processing error\\._", { parse_mode: "MarkdownV2" });
  }
});

// --- 🚀 LAUNCH ---
bot.launch().then(() => console.log("🚀 Stylish 2026 Bot Live: Text + Voice"));

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));