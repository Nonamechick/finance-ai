import "dotenv/config";
import { Telegraf, Markup } from "telegraf";
import { createClient } from "@supabase/supabase-js";

// ✅ INIT
const bot = new Telegraf(process.env.BOT_TOKEN!);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// 🧠 STATE
const userState: Record<number, any> = {};

// =======================
// START
// =======================
bot.start((ctx) => {
  ctx.reply(
    "👋 Welcome!\nChoose an action:",
    Markup.keyboard([
      ["➕ Add Expense", "💰 Add Income"],
      ["📊 Report", "🗑️ Undo Last"],
    ]).resize()
  );
});

// =======================
// BUTTON HANDLERS
// =======================

bot.hears("➕ Add Expense", (ctx) => {
  userState[ctx.from.id] = { type: "expense", step: "amount" };
  ctx.reply("Enter expense amount:");
});

bot.hears("💰 Add Income", (ctx) => {
  userState[ctx.from.id] = { type: "income", step: "amount" };
  ctx.reply("Enter income amount:");
});

// =======================
// REPORT
// =======================

bot.hears("📊 Report", async (ctx) => {
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 7);

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .gte("date", fromDate.toISOString());

  if (error) {
    console.log(error);
    return ctx.reply("❌ Failed to fetch report");
  }

  const income =
    data?.filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  const expense =
    data?.filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  ctx.reply(`
📊 Last 7 Days

💰 Income: ${income}
💸 Expense: ${expense}
📈 Net: ${income - expense}
  `);
});

// =======================
// UNDO LAST
// =======================

bot.hears("🗑️ Undo Last", async (ctx) => {
  const { data } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1);

  if (!data?.length) return ctx.reply("❌ No transactions");

  const last = data[0];

  await supabase
    .from("transactions")
    .delete()
    .eq("id", last.id);

  ctx.reply(`🗑️ Deleted: ${last.amount}`);
});

// =======================
// TEXT HANDLER (UPDATED)
// =======================

bot.on("text", async (ctx) => {
  const state = userState[ctx.from.id];
  if (!state) return;

  const text = ctx.message.text;

  // STEP 1: AMOUNT
  if (state.step === "amount") {
    const amount = Number(text);

    if (!amount) return ctx.reply("❌ Enter valid amount");

    state.amount = amount;
    state.step = "category";

    return ctx.reply("Enter category:");
  }

  // STEP 2: CATEGORY + SAVE
  if (state.step === "category") {
    const categoryName = text;

    // 1. FIND CATEGORY
    let { data: category } = await supabase
      .from("categories")
      .select("*")
      .eq("name", categoryName)
      .single();

    let categoryId = category?.id;

    // 2. CREATE IF NOT EXISTS
    if (!categoryId) {
      const { data: newCat } = await supabase
        .from("categories")
        .insert({
          name: categoryName,
          type: state.type,
        })
        .select()
        .single();

      categoryId = newCat?.id;
    }

    // 3. INSERT TRANSACTION (UPDATED PART ONLY)
    await supabase.from("transactions").insert({
      amount: state.amount,
      type: state.type,
      category_id: categoryId,   // ✅ IMPORTANT
      date: new Date().toISOString(),
    });

    const sign = state.type === "expense" ? "-" : "+";

    ctx.reply(`✅ Saved:\n${sign} ${state.amount} (${categoryName})`);

    delete userState[ctx.from.id];
  }
});

// =======================
// RUN
// =======================

bot.launch();
console.log("🤖 Bot is running...");