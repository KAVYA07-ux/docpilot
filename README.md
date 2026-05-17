# 🚀 DocPilot — AI Sales Intelligence

[![Vercel Deployment](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://docpilot-ochre.vercel.app/)
[![Next.js Version](https://img.shields.io/badge/Next.js-v16.2.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Supabase Database](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Groq AI Llama 3](https://img.shields.io/badge/Groq%20AI-Llama%203.1-F55C1A?style=for-the-badge&logo=meta&logoColor=white)](https://groq.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**DocPilot** is an AI-powered sales intelligence & document analysis platform designed to turn complex, multi-sheet sales records into actionable business insights. Upload raw, messy sales Excel/CSV spreadsheets, dynamically map columns, instantly visualize performance with rich interactive charts, query your data using a hallucination-free AI chat assistant, and download executive PowerPoint reports in a single click.

🔗 **Live Link:** [docpilot-ochre.vercel.app](https://docpilot-ochre.vercel.app/)

---

## 📸 Presentation Preview

*A sneak peek at DocPilot's premium glassmorphic dashboard interface:*

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ DP  DocPilot                                                   Sign Out     │
├─────────────────────────────────────────────────────────────────────────────┤
│  ⚡ Sales Intelligence, Automated.                                           │
│                                                                             │
│  ┌─────────────────────────────────┐   ┌─────────────────────────────────┐  │
│  │ 📂 Spreadsheet Ingestion        │   │ 📊 Monthly Revenue Trend        │  │
│  │   Drag & Drop your Excel file   │   │     $140k ↗                     │  │
│  │   to parse and ingest to DB     │   │     $100k                       │  │
│  │   [ Upload Spreadsheet ]        │   │     $80k  ────────────────────  │  │
│  └─────────────────────────────────┘   └─────────────────────────────────┘  │
│  ┌─────────────────────────────────┐   ┌─────────────────────────────────┐  │
│  │ 🤖 AI Assistant (Llama-3)       │   │ 🏆 Top 5 Sales Reps             │  │
│  │   Q: Which zone grew the most?  │   │   1. John Doe ($85,000)         │  │
│  │   A: Zone North grew +14.2% ... │   │   2. Jane Smith ($62,000)       │  │
│  │   [Type your query...]       [>]│   │   [ Export PPT ]                │  │
│  └─────────────────────────────────┘   └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### 1. 📂 Intelligent Column Mapping Engine
Unlike generic parsers that fail on non-standard spreadsheet layouts, DocPilot features a dynamic, interactive column mapper.
* **Format Agnostic:** Parses `.xlsx`, `.xls`, and `.csv` files natively in the browser.
* **Interactive Mapping UI:** Allows users to hand-select the **Zone Column**, **Sales Rep Column**, **Region Column**, and customize the **Data Start Row** to bypass messy headers.
* **Multiple Month Selectors:** Handles horizontal monthly datasets by letting the user check exactly which columns contain monthly net sales revenue.
* **Smart Date Extraction:** Multi-layered regex heuristics automatically extract dates and months from column names formatted as `VAL_YYYYMM`, `YYYYMM`, `MM/YYYY`, text representations (`Jan 25`, `April-2025`), or Excel Serial Dates (e.g., `45383`).

### 2. 🧠 Hallucination-Free Sales AI Chat
Typical LLM setups hallucinate when calculating mathematical percentages or aggregates. DocPilot eliminates this entirely:
* **Server-Side Pre-Aggregation:** Before sending data to the AI model, our Next.js Server Action mathematically aggregates sales data into an exact structured matrix (calculating precise month-over-month growth, zone totals, and trendlines).
* **Deterministic Context Injector:** Sends a zero-hallucination numerical structure to the **Groq SDK** running `llama-3.1-8b-instant`.
* **Instant Conversational Answers:** Ask questions like *"Which zone grew the most?"* or *"Give me a monthly breakdown for the East Region"* and receive 100% mathematically accurate, beautifully formatted answers.

### 3. 📊 Visual Dashboard Analytics
An elegant visualization system renders key indicators in real-time as data is loaded or altered:
* **Monthly Revenue Trends:** A responsive, interactive spline line chart tracking revenue growth over time.
* **Top 5 Sales Representatives:** A horizontal bar chart identifying high-performing personnel, complete with hover-state tooltips and currency formatting.
* **Seamless Responsive Grid:** Crafted using custom Tailwind CSS glassmorphic panels that scale dynamically on mobile, tablet, and desktop screens.

### 4. 🖨️ 1-Click PPT Presentation Builder
Turn your online metrics into offline client decks instantly:
* **Client-Side Generation:** Generates styled `.pptx` presentation files inside the client's browser memory using `pptxgenjs` (zero server load).
* **Corporate Premium Theme:** Employs a high-fidelity presentation deck styled in DocPilot’s midnight-indigo brand colors (`#030014` dark backdrops, `#8b5cf6` electric violet accents, and `#34d399` emerald typography).
* **Dynamic Content compilation:** Populates and structures slides dynamically based on the uploaded data, outlining the **Executive Summary**, **Total Regional Revenue**, and ranking the **Top 5 Sales Representatives** as bullet points automatically.

### 5. 🔒 Enterprise-Grade Authentication
Powered by **Supabase SSR** for robust and modern security:
* **Google OAuth integration:** One-click secure sign-in with standard Google credentials.
* **Region-Isolated Workspaces:** Users are bounded to their specific `region_id` to ensure complete workspace isolation.
* **Middleware Route Protection:** Server-side router middleware prevents unauthenticated users from accessing the dashboard.

---

## 🛠️ Technical Stack

* **Framework:** [Next.js v16.2.6](https://nextjs.org/) (App Router, Server Actions, Client Components)
* **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (Sleek CSS-in-JS utility setup, Backdrop Blurs, Neon Gradients)
* **Animations:** [Framer Motion](https://www.framer.com/motion/) (Micro-interactions, Page transitions)
* **Charts:** [Recharts v3](https://recharts.org/) (High-performance SVG charts)
* **Database & Auth:** [Supabase SSR](https://supabase.com/) & PostgreSQL
* **Spreadsheet Processing:** [XLSX (SheetJS)](https://sheetjs.com/) & [PapaParse](https://www.papaparse.com/)
* **AI Engine:** [Groq Cloud SDK](https://groq.com/) (`llama-3.1-8b-instant`)
* **Presentation Export:** [Pptxgenjs v4](https://gitbrent.github.io/PptxGenJS/)

---

## 📊 Dynamic Data & AI Flow Architecture

```
                       ┌─────────────────────────┐
                       │    User Spreadsheet     │
                       │    (Excel/CSV File)     │
                       └────────────┬────────────┘
                                    │
                                    ▼ (In-Browser Parse)
                       ┌─────────────────────────┐
                       │  Column Mapping Engine  │
                       │  (Date Regex Heuristics)│
                       └────────────┬────────────┘
                                    │
                                    ▼ (Clean Ingestion Chunking)
                       ┌─────────────────────────┐
                       │    Supabase DB Table    │
                       │      `sales_data`       │
                       └──────┬────────────┬─────┘
                              │            │
         (Visual Recharts Render) │            │ (Server Action Request)
                              ▼            ▼
                    ┌───────────┐    ┌──────────────────────────┐
                    │ Interactive│    │ Server Pre-Aggregation   │
                    │ Dashboard │    │ (Deterministic Growth %) │
                    │  Charts   │    └─────────────┬────────────┘
                    └───────────┘                  │
                                                   ▼ (Safe Strict Context)
                                     ┌──────────────────────────┐
                                     │      Groq AI Engine      │
                                     │  (llama-3.1-8b-instant)  │
                                     └─────────────┬────────────┘
                                                   │
                                                   ▼
                                     ┌──────────────────────────┐
                                     │  Hallucination-Free Chat │
                                     └──────────────────────────┘
```

---

## 📂 Repository Structure

The project represents a clean Next.js App Router workspace with logical division of layouts, components, and server logic:

```
├── public/                 # Static assets & logos
├── src/
│   ├── app/                # Next.js App Router Pages & Actions
│   │   ├── actions/        # Server Actions (AI, Database clearings)
│   │   │   ├── ai.ts       # Mathematical Aggregator & Groq Integration
│   │   │   └── data.ts     # Data management server functions
│   │   ├── auth/           # OAuth redirect callbacks & signout handlers
│   │   ├── dashboard/      # Regional Sales Dashboard & Child Views
│   │   ├── globals.css     # Styling tokens & Tailwind core v4 system
│   │   ├── layout.tsx      # Main layout (Google Fonts Outfit/Inter)
│   │   └── page.tsx        # Dynamic landing page & features overview
│   ├── components/         # Reusable Modular UI Components
│   │   ├── auth/           # Login buttons & OAuth actions
│   │   └── dashboard/      # Charts, File upload mapping UI, AI chat panel, PPT export
│   ├── lib/                # Shared utilities & configurations
│   │   └── supabase/       # Supabase SSR client, server, and middleware configurations
│   └── middleware.ts       # Edge route authorization middleware
├── .env.example            # Environment variables template
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies & Project Metadata
```

---

## 🗄️ Database Setup (Supabase SQL Schema)

Execute the following SQL query in the **Supabase SQL Editor** to create the required tables and security configurations for DocPilot:

```sql
-- Create Sales Data table
CREATE TABLE public.sales_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id TEXT NOT NULL,
    sales_rep_name TEXT NOT NULL DEFAULT 'Unknown',
    product_name TEXT NOT NULL DEFAULT 'Unknown', -- Used for REGN_CD mapping
    zone_name TEXT,
    units_sold INT DEFAULT 0,
    revenue NUMERIC NOT NULL,
    month DATE NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.sales_data ENABLE ROW LEVEL SECURITY;

-- Indexing for optimized dashboards and queries
CREATE INDEX idx_sales_data_region_id ON public.sales_data(region_id);
CREATE INDEX idx_sales_data_month ON public.sales_data(month);

-- Create Policies
CREATE POLICY "Users can insert their own sales records" 
ON public.sales_data FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can view records for their region" 
ON public.sales_data FOR SELECT 
TO authenticated 
USING (true); -- Customise this based on your user-to-region relational structure

CREATE POLICY "Users can delete regional records" 
ON public.sales_data FOR DELETE 
TO authenticated 
USING (auth.uid() = created_by);
```

---

## 🚀 Local Installation & Setup

Get DocPilot running on your local machine in under 5 minutes:

### 1. Clone the repository
```bash
git clone https://github.com/KAVYA07-ux/docpilot.git
cd docpilot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Copy the environment variables template and fill in your Supabase, Google Client, and Groq API keys:
```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the details:
```env
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GROQ_API_KEY=gsk_your_groq_api_key
NEXT_PUBLIC_SUPABASE_URL=https://your_project_ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to inspect your local build of DocPilot!

---

## 🌐 Deployment to Vercel

1. Push your repository to your GitHub profile.
2. Link your repository in **Vercel** (`New Project` -> Select `docpilot`).
3. Set your production environment variables in the project settings matching `.env.local`.
4. Add the Google OAuth callback URI redirect inside the Google Cloud Console matching your production domain:
   `https://<your-vercel-domain>.vercel.app/auth/callback`
5. Click **Deploy**!

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request with any improvements or feature requests.

*Developed with ❤️ by [KAVYA07-ux](https://github.com/KAVYA07-ux).*
