# Product Intelligence AI

Turn messy industrial catalog data into validated, commerce-ready product intelligence.

This project is an AI-powered enrichment pipeline for B2B industrial product catalogs. It transforms unstructured, abbreviated product data into standardized formats with technical attributes, commerce descriptions, and confidence scores.

## Features

- **Hybrid Enrichment Pipeline**: Uses deterministic rules combined with semantic extraction.
- **Strict Guardrails**: Prevents hallucination by requiring exact text evidence for extracted attributes.
- **Confidence Scoring**: Flags low-confidence output for human-in-the-loop review.
- **Ground Truth Evaluation**: Built-in benchmarking engine to prove extraction accuracy.

## Run Locally

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set your Gemini API key in a `.env` file:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`.