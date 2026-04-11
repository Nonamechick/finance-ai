

# 💰 FinanceAI: Autonomous Financial Intelligence

A high-performance, full-stack financial ecosystem. This project integrates a **Next.js 14 Dashboard** with a multimodal **AI-powered Telegram Bot**. Leveraging **Gemini 1.5 Flash**, it allows users to manage personal finances through natural language and voice commands, syncing instantly to a real-time analytics suite.

-----

## 🚀 Quick Start

Follow these steps to deploy the project locally or to the cloud.

### **1. Prerequisites**

  * **Node.js 18+** & **npm**
  * A **Supabase** Project (Free Tier works)
  * A **Telegram Bot Token** (from [@BotFather](https://t.me/botfather))
  * A **Gemini API Key** (from [Google AI Studio](https://aistudio.google.com/))

### **2. Installation**

```bash
git clone https://github.com/your-username/finance-ai.git
cd finance-ai
npm install
```

### **3. Environment Setup**

Create a `.env.local` file in the root directory:

```env
# AI & Telegram
BOT_TOKEN=your_telegram_bot_token
GEMINI_API_KEY=your_gemini_api_key

# Supabase (Settings > API)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### **4. Database Schema**

Run this SQL in your [Supabase SQL Editor](https://www.google.com/search?q=https://supabase.com/dashboard) to initialize the backend:

```sql
create table transactions (
  id uuid default gen_random_uuid() primary key,
  amount numeric not null,
  type text check (type in ('income', 'expense')),
  category text,
  note text,
  created_at timestamptz default now()
);
```

### **5. Running Locally**

You must run both the Dashboard and the Bot. Open two terminal tabs:

**Tab 1 (Web Dashboard):**

```bash
npm run dev
```

**Tab 2 (Telegram Bot):**

```bash
npx ts-node bot/index.ts
```

-----

## 🏗️ Technical Architecture

  * **Multimodal AI:** Processes text like `"55 income"` and OGG voice messages via Gemini's native audio-to-JSON capabilities.
  * **Real-time Sync:** Dashboard uses PostgreSQL Row Level Security (RLS) and real-time listeners to update charts as soon as the bot inserts data.
  * **UI/UX:** Built with **Tailwind CSS**, **Shadcn UI**, and **Recharts** for high-density data visualization.

-----

## 🚢 Deployment (Railway / Production)

To run both services in a single container, use this parallel execution command in your **Railway Start Command**:

```bash
npm run start & npx ts-node bot/index.ts
```

*Note: If the bot stops responding, ensure "Health Checks" are disabled in your Railway settings as the bot does not listen for HTTP traffic by default.*

-----

## 🛠️ Tech Stack

  * **Next.js 14** (App Router)
  * **Supabase** (DB & Real-time)
  * **Google Gemini 1.5 Flash** (AI)
  * **Telegraf.js** (Bot Framework)
  * **TypeScript** (Type Safety)

-----

## 📜 License

Licensed under the MIT License. Feel free to fork and modify.
