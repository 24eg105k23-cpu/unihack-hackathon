import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { RawProduct, EnrichedProduct } from './src/types';
import { enrichProduct } from './server/enricher';
import { evaluateEnrichedProducts } from './server/evaluator';
import { filterProductsByQuery } from './server/search';
import { DEFAULT_RAW_PRODUCTS } from './src/data/sampleDataset';
import { GROUND_TRUTH_DATASET } from './src/data/groundTruth';
import { getReferenceDataStats } from './src/referenceData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Product Intelligence AI Engine', timestamp: new Date().toISOString() });
  });

  // Get preloaded sample dataset
  app.get('/api/sample-data', (req, res) => {
    res.json({ success: true, count: DEFAULT_RAW_PRODUCTS.length, data: DEFAULT_RAW_PRODUCTS });
  });

  // Get ground truth benchmark dataset
  app.get('/api/ground-truth', (req, res) => {
    res.json({ success: true, count: GROUND_TRUTH_DATASET.length, data: GROUND_TRUTH_DATASET });
  });

  // Get active reference data metadata
  app.get('/api/reference-data', (req, res) => {
    res.json({ success: true, stats: getReferenceDataStats() });
  });

  // Enrich single product
  app.post('/api/enrich', async (req, res) => {
    try {
      const rawProduct = req.body as RawProduct;
      if (!rawProduct || !rawProduct.Mfg_Part_Num) {
        return res.status(400).json({ success: false, error: 'Invalid product record. Mfg_Part_Num is required.' });
      }
      const enriched = await enrichProduct(rawProduct);
      return res.json({ success: true, data: enriched });
    } catch (error: any) {
      console.error('Error enriching product:', error);
      return res.status(500).json({ success: false, error: error.message || 'Enrichment failed' });
    }
  });

  // Enrich batch of products
  app.post('/api/enrich-batch', async (req, res) => {
    try {
      const { products } = req.body as { products: RawProduct[] };
      if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ success: false, error: 'Array of products is required' });
      }

      const results: EnrichedProduct[] = [];
      for (const raw of products) {
        try {
          const enriched = await enrichProduct(raw);
          results.push(enriched);
        } catch (err: any) {
          console.error(`Failed to enrich product ${raw.Mfg_Part_Num}:`, err);
        }
      }

      return res.json({
        success: true,
        totalSubmitted: products.length,
        totalEnriched: results.length,
        data: results,
      });
    } catch (error: any) {
      console.error('Error in batch enrichment:', error);
      return res.status(500).json({ success: false, error: error.message || 'Batch enrichment failed' });
    }
  });

  // Ground Truth Evaluation endpoint
  app.post('/api/evaluate', (req, res) => {
    try {
      const { products } = req.body as { products: EnrichedProduct[] };
      if (!Array.isArray(products)) {
        return res.status(400).json({ success: false, error: 'Array of enriched products required for evaluation' });
      }

      const evaluation = evaluateEnrichedProducts(products, GROUND_TRUTH_DATASET);
      return res.json({ success: true, data: evaluation });
    } catch (error: any) {
      console.error('Evaluation error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Evaluation failed' });
    }
  });

  // Natural Language Search endpoint
  app.post('/api/search', (req, res) => {
    try {
      const { products, query } = req.body as { products: EnrichedProduct[]; query: string };
      if (!Array.isArray(products)) {
        return res.status(400).json({ success: false, error: 'Products array is required' });
      }

      const filtered = filterProductsByQuery(products, query || '');
      return res.json({ success: true, query, count: filtered.length, data: filtered });
    } catch (error: any) {
      console.error('Search error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Search failed' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Product Intelligence AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
