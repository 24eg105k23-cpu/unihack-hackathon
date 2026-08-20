import React, { useState, useEffect } from 'react';
import { RawProduct, EnrichedProduct } from './types';
import { DEFAULT_RAW_PRODUCTS } from './data/sampleDataset';
import { Navbar } from './components/Navbar';
import { Sidebar, NavigationTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { EnrichmentView } from './components/EnrichmentView';
import { ReviewQueueView } from './components/ReviewQueueView';
import { EvaluationView } from './components/EvaluationView';
import { SettingsView } from './components/SettingsView';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { UploadModal } from './components/UploadModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [rawProducts, setRawProducts] = useState<RawProduct[]>(DEFAULT_RAW_PRODUCTS);
  const [enrichedProducts, setEnrichedProducts] = useState<EnrichedProduct[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<{
    processed: number;
    total: number;
    currentMpn: string;
  }>({ processed: 0, total: DEFAULT_RAW_PRODUCTS.length, currentMpn: '' });
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [inspectingProduct, setInspectingProduct] = useState<EnrichedProduct | null>(null);

  // Initialize and auto-enrich initial default dataset on start
  useEffect(() => {
    runBatchEnrichment(DEFAULT_RAW_PRODUCTS);
  }, []);

  const runBatchEnrichment = async (productsToProcess: RawProduct[]) => {
    if (productsToProcess.length === 0 || isProcessing) return;
    setIsProcessing(true);
    setBatchProgress({ processed: 0, total: productsToProcess.length, currentMpn: 'Initializing...' });

    const newEnrichedList: EnrichedProduct[] = [];

    try {
      // First try batch API
      const response = await fetch('/api/enrich-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: productsToProcess }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setEnrichedProducts(result.data);
          setBatchProgress({
            processed: result.data.length,
            total: productsToProcess.length,
            currentMpn: 'Completed',
          });
          setIsProcessing(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Batch endpoint in-flight, streaming individually...', err);
    }

    // Fallback: Individual sequential enrichment
    for (let i = 0; i < productsToProcess.length; i++) {
      const raw = productsToProcess[i];
      setBatchProgress({
        processed: i + 1,
        total: productsToProcess.length,
        currentMpn: raw.Mfg_Part_Num || `Item ${i + 1}`,
      });

      try {
        const res = await fetch('/api/enrich', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(raw),
        });
        if (res.ok) {
          const itemRes = await res.json();
          if (itemRes.success && itemRes.data) {
            newEnrichedList.push(itemRes.data);
            setEnrichedProducts([...newEnrichedList]);
          }
        }
      } catch (e) {
        console.error('Failed to enrich product', raw.Mfg_Part_Num, e);
      }
    }

    setIsProcessing(false);
  };

  const handleEnrichSingle = async (raw: RawProduct) => {
    try {
      const res = await fetch('/api/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raw),
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data) {
          setEnrichedProducts(prev => {
            const filtered = prev.filter(p => p.raw.Mfg_Part_Num !== raw.Mfg_Part_Num);
            return [...filtered, result.data];
          });
        }
      }
    } catch (err) {
      console.error('Single product enrichment failed:', err);
    }
  };

  const handleEnrichSelected = (rawList: RawProduct[]) => {
    runBatchEnrichment(rawList);
  };

  const handleUpdateProduct = (updatedProduct: EnrichedProduct) => {
    setEnrichedProducts(prev =>
      prev.map(p => (p.raw.Mfg_Part_Num === updatedProduct.raw.Mfg_Part_Num ? updatedProduct : p))
    );
    if (inspectingProduct?.raw.Mfg_Part_Num === updatedProduct.raw.Mfg_Part_Num) {
      setInspectingProduct(updatedProduct);
    }
  };

  const handleLoadNewDataset = (newProducts: RawProduct[]) => {
    setRawProducts(newProducts);
    setEnrichedProducts([]);
    runBatchEnrichment(newProducts);
  };

  const reviewCount = enrichedProducts.filter(
    p => p.status === 'needs_review' || p.confidence.level === 'review' || p.validation.status === 'FAIL'
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        totalLoaded={rawProducts.length}
        totalEnriched={enrichedProducts.length}
        needsReviewCount={reviewCount}
        onRunBatch={() => runBatchEnrichment(rawProducts)}
        isProcessing={isProcessing}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Enterprise Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          productsCount={rawProducts.length}
          enrichedCount={enrichedProducts.length}
          reviewCount={reviewCount}
          onOpenUpload={() => setIsUploadOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-950">
          {activeTab === 'dashboard' && (
            <DashboardView
              rawProducts={rawProducts}
              enrichedProducts={enrichedProducts}
              onNavigate={setActiveTab}
              onOpenUpload={() => setIsUploadOpen(true)}
              onRunBatch={() => runBatchEnrichment(rawProducts)}
              isProcessing={isProcessing}
              onSelectProductForDetail={setInspectingProduct}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              rawProducts={rawProducts}
              enrichedProducts={enrichedProducts}
              onOpenUpload={() => setIsUploadOpen(true)}
              onEnrichSingle={handleEnrichSingle}
              onEnrichSelected={handleEnrichSelected}
              onSelectProductForDetail={setInspectingProduct}
              onNavigateToReview={(prod) => {
                setActiveTab('review-queue');
              }}
              isProcessing={isProcessing}
            />
          )}

          {activeTab === 'enrichment' && (
            <EnrichmentView
              rawProducts={rawProducts}
              enrichedProducts={enrichedProducts}
              onRunBatch={() => runBatchEnrichment(rawProducts)}
              onSelectProductForDetail={setInspectingProduct}
              isProcessing={isProcessing}
              batchProgress={batchProgress}
            />
          )}

          {activeTab === 'review-queue' && (
            <ReviewQueueView
              enrichedProducts={enrichedProducts}
              onUpdateProduct={handleUpdateProduct}
              onSelectProductForDetail={setInspectingProduct}
            />
          )}

          {activeTab === 'evaluation' && (
            <EvaluationView enrichedProducts={enrichedProducts} />
          )}

          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Product Detail Modal Drawer */}
      <ProductDetailDrawer
        product={inspectingProduct}
        onClose={() => setInspectingProduct(null)}
        onNavigateToReview={() => {
          setActiveTab('review-queue');
        }}
      />

      {/* CSV Dataset Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onLoadDataset={handleLoadNewDataset}
      />
    </div>
  );
}
