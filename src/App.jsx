import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Seo from './components/Seo';
import SiteNavigation from './components/SiteNavigation';
import './css/main.css';

// Only import Home eagerly for better landing page performance
import Home from './components/Home';

// Lazy load all other components
const PdfMerger = lazy(() => import('./components/PdfMerger'));
const PdfSplitter = lazy(() => import('./components/PdfSplitter'));
const PdfCompressor = lazy(() => import('./components/PdfCompressor'));
const GifMaker = lazy(() => import('./components/GifMaker'));
const QrCodeTool = lazy(() => import('./components/QrCodeTool'));
const CidrCalculator = lazy(() => import('./components/CidrCalculator'));
const CodeFormatter = lazy(() => import('./components/CodeFormatter'));
const Base64Tool = lazy(() => import('./components/Base64Tool'));
const WebsiteScraper = lazy(() => import('./components/WebsiteScraper'));
const VideoSpeedController = lazy(() => import('./components/VideoSpeedController'));

// Create a loading component for better user experience
const LoadingFallback = () => (
  <div className="loading-container">
    <div className="loading-spinner"></div>
    <p>Loading tool...</p>
  </div>
);

function App() {
  return (
    <Router>
      <div className="app dark">
        <a className="tools-skip" href="#main-content">Skip to content</a>
        <div className="container">
        <Seo />
          <SiteNavigation />
          <Routes>
            {/* Home is not lazy loaded for better initial performance */}
            <Route path="/" element={<Home />} />
            
            {/* All other routes use lazy loading */}
            <Route path="/pdf-merger/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <PdfMerger />
              </Suspense>
            } />
            <Route path="/pdf-splitter/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <PdfSplitter />
              </Suspense>
            } />
            <Route path="/pdf-compressor/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <PdfCompressor />
              </Suspense>
            } />
            <Route path="/gif-maker/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <GifMaker />
              </Suspense>
            } />
            <Route path="/qr-code-tool/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <QrCodeTool />
              </Suspense>
            } />
            <Route path="/cidr-calculator/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <CidrCalculator />
              </Suspense>
            } />
            <Route path="/code-formatter/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <CodeFormatter />
              </Suspense>
            } />
            <Route path="/base64-encoder-decoder/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <Base64Tool />
              </Suspense>
            } />
            <Route path="/website-scraper/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <WebsiteScraper />
              </Suspense>
            } />
            <Route path="/video-speed-controller/*" element={
              <Suspense fallback={<LoadingFallback />}>
                <VideoSpeedController />
              </Suspense>
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
