# BlueB ERP

A comprehensive ERP system for garment manufacturing and export business management.


<img width="1280" height="640" alt="BlueB-Dev" src="https://github.com/user-attachments/assets/5cdefed4-4908-4132-ab97-f2f93e8b6de3" />


## Features

- **Job Management** - Create and manage export jobs with full tracking
- **Topsheet Generation** - Generate export topsheets with automatic calculations
- **Inventory Management** - Track inventory with SKU management
- **Customer Management** - Manage buyer/customer directory
- **Document Generation** - Generate PDF/Word documents for jobs
- **Expense Tracking** - Track job expenses with categories
- **Reports & Analytics** - Dashboard with key metrics
- **Multi-user Support** - Role-based access control (Admin/User)

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (via Prisma ORM)
- **Authentication**: NextAuth.js
- **PDF Generation**: @react-pdf/renderer, pdfkit
- **Document Generation**: docx library

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/blueb-erp.git
cd blueb-erp
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
copy .env.example .env
```

4. Update `.env` with your database credentials:

```
DATABASE_URL="postgresql://user:password@localhost:5432/blueb_erp"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

5. Set up the database:

```bash
npx prisma migrate dev
```

6. Run the development server:

```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

### Default Login

- Email: `admin@blueb.com`
- Password: `admin123`

## Deployment to Vercel

### Option 1: Deploy from GitHub (Recommended)

1. **Push code to GitHub** (run the provided script or manually):

   ```bash
   gh auth login  # Authenticate with GitHub
   gh repo create blueb-erp --private --source=. --push
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com) and sign in
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Add the following environment variables in Vercel:
     - `DATABASE_URL` - Your PostgreSQL connection string (use Supabase, Neon, or Railway)
     - `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
     - `NEXTAUTH_URL` - Your Vercel deployment URL
   - Click "Deploy"

### Option 2: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Database Setup for Production

For Vercel deployment, you'll need a hosted PostgreSQL database:

- **Supabase** (Free tier available): [supabase.com](https://supabase.com)
- **Neon** (Free tier available): [neon.tech](https://neon.tech)
- **Railway**: [railway.app](https://railway.app)

After setting up your database:

1. Update `DATABASE_URL` in Vercel environment variables
2. Run `npx prisma migrate deploy` via Vercel CLI or create a migration script

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── api/            # API routes
│   ├── jobs/           # Jobs pages
│   ├── customers/      # Customer pages
│   ├── inventory/      # Inventory pages
│   └── topsheets/      # Topsheet pages
├── components/         # React components
│   ├── jobs/          # Job-related components
│   └── layout/        # Layout components
└── lib/               # Utility functions and contexts
    ├── auth.ts        # Authentication config
    ├── prisma.ts      # Database client
    └── utils.ts       # Helper functions
```

## License

MIT License
