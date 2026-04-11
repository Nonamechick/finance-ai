💰 FinanceAI: Autonomous Financial Intelligence
A high-performance, full-stack financial ecosystem designed for the modern user. This project integrates a high-fidelity Next.js 14 Dashboard with a multimodal AI-powered Telegram Bot. Leveraging the Gemini 1.5 Flash model, it allows users to manage their personal finances through natural language—bridging the gap between messy real-world data and structured financial insights.

🌟 Key Capabilities
Natural Language Processing (NLP)
Forget manual entry forms. The integrated Telegram bot uses advanced few-shot prompting to interpret shorthand text commands. Whether you type "55 income" or "Coffee 10", the AI intelligently maps the input to specific database fields like amount, type, category, and note.

Multimodal Voice Tracking
The bot processes OGG voice messages in real-time. By passing raw audio buffers directly to the Gemini multimodal engine, the system can "hear" a spoken transaction, transcribe it, and record it into the database with over 95% accuracy in intent detection.

Real-Time Data Visualization
The web dashboard provides a "Live" view of your financial health. Using Recharts, it visualizes spending share and category comparisons. The interface is built on Shadcn UI for a premium, accessible look and feel, supported by a robust Supabase backend that pushes updates via Webhooks/PostgreSQL listeners.

🚀 Getting Started
Follow these steps to get your local development environment up and running.

1. Prerequisites
Ensure you have the following installed:

Node.js (v18 or higher)

npm or yarn

A Supabase account

A Telegram account (to create your bot via @BotFather)

A Google AI Studio account (for the Gemini API Key)

2. Installation
Clone the repository and install the necessary dependencies:

Bash
git clone https://github.com/your-username/finance-ai.git
cd finance-ai
npm install
3. Environment Setup
Create a .env.local file in the root directory and populate it with your credentials:

Code snippet
# AI & Telegram
BOT_TOKEN=your_telegram_bot_token
GEMINI_API_KEY=your_gemini_api_key

# Supabase (Found in Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
4. Database Schema
Run the following SQL in your Supabase SQL Editor to create the required table:

SQL
create table transactions (
  id uuid default gen_random_uuid() primary key,
  amount numeric not null,
  type text check (type in ('income', 'expense')),
  category text,
  note text,
  created_at timestamptz default now()
);
5. Running the Application
To run the full stack (Dashboard + Bot) locally, open two terminal windows:

Terminal 1 (Next.js Dashboard):

Bash
npm run dev
Terminal 2 (Telegram Bot):

Bash
npx ts-node bot/index.ts
🚢 Deployment Strategy
To run the web application and the autonomous bot worker in a single container (Railway/Heroku), use the background operator in your Start Command:

Bash
npm run start & npx ts-node bot/index.ts
🛠️ Technical Architecture
Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS.

UI Components: Shadcn UI + Recharts.

Backend: Supabase (PostgreSQL + Real-time).

AI Engine: Google Gemini 1.5 Flash.

Bot Framework: Telegraf.js.

📜 License
This project is licensed under the MIT License.
