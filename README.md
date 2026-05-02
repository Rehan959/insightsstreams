# InsightStream AI

InsightStream AI is a React + Vite data exploration app for CSV files. You upload a dataset, the app parses it in the browser, generates an AI summary with Groq, and turns the data into charts, metrics, and a prediction-style analysis panel.

## What The App Does

- Upload a CSV file with drag and drop or file picker
- Parse rows on the client with Papa Parse
- Generate an AI-written dataset summary using the Groq Chat Completions API
- Suggest chart ideas from the uploaded headers and sample rows
- Render dashboard metrics and charts from the uploaded data
- Let you ask for a focused analysis by entering a column or tag name
- Show a raw data preview for the first few rows

## How It Works

1. The CSV file is uploaded in the `FileUpload` component.
2. Papa Parse reads the file with headers enabled and dynamic typing turned on.
3. Parsed rows are passed into `App.tsx`.
4. `App.tsx` builds a lightweight dataset summary from the headers and sample rows.
5. That summary is sent to Groq through `src/lib/groq.ts` to generate:
   - a plain-English dataset summary
   - chart suggestions
   - prediction-style column analysis when the user asks for it
6. The `Dashboard` component uses the uploaded rows to render cards, charts, and the AI summary.

## Current UI Flow

- Home screen:
  Upload your CSV and see the landing section with the disabled prediction input.

- After upload:
  The dashboard shows metrics, trend charts, distribution charts, AI analysis, and a data preview table.

- Prediction section:
  Enter a column name like `sales`, `revenue`, or `region` and the app tries to match it to the closest dataset column. It then shows an AI explanation plus a supporting chart for that column.

## Tech Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS 4
- Recharts
- Motion
- Papa Parse
- Groq API

## Project Structure

```text
src/
  App.tsx                  Main page flow and prediction logic
  main.tsx                 React entry point
  components/
    FileUpload.tsx         CSV upload and parsing
    Dashboard.tsx          Main charts, metrics, summary, and table
    ui/                    Reusable UI primitives
  lib/
    groq.ts                AI requests for summary, suggestions, predictions
    utils.ts               Shared utility helpers
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Groq API key

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
```

The Vite config injects `GROQ_API_KEY` into the frontend build for local development and production builds.

### 3. Start the app

```bash
npm run dev
```

The dev server runs on `http://localhost:3000`.

## Available Scripts

```bash
npm run dev      # Start local development server
npm run build    # Create production build
npm run preview  # Preview the production build locally
npm run lint     # Run TypeScript type-checking
```

## Notes And Limitations

- The app currently supports CSV upload in the UI.
- AI output depends on the quality of column names and sample rows in the dataset.
- Numeric charts rely on at least one column being interpreted as numeric.
- Groq requests are made from the frontend, so the API key is injected at build/dev time through Vite.

## Example Use Cases

- Sales dataset exploration
- Revenue or performance summaries
- Region/category comparison
- Quick analyst-style readouts for uploaded business data
- Lightweight dataset review before deeper BI work

## Summary

InsightStream AI is best thought of as a lightweight AI-assisted CSV dashboard: upload data, get a readable summary, inspect charts, and ask for targeted column-level analysis without building a full analytics pipeline first.
