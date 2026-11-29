# FIES Explorer

CSCI 177i Data Visualization final project. Upload a Family Income and Expenditure Survey CSV,
clean it automatically in the browser, and view the dashboards.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Structure

- `app/` — pages (landing page for now)
- `components/` — UI components
- `lib/cleanFIES.ts` — the automated cleaning pipeline (to be implemented)

Stack: Next.js · TypeScript · Tailwind CSS · Papa Parse · Recharts · lucide-react
