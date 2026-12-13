/* eslint-disable react/prop-types -- The splitter supplies the generated download files. */
import { useCallback, useRef, useState } from 'react';
import { Download, FileText, Scissors, UploadCloud } from 'lucide-react';
import Layout from './Layout';
import { getSeoData } from '../seoData';
import { loadPdf, parsePageSelection, splitPdfPages } from '../tools/pdf-splitter';
import '../css/tools/pdf-splitter.css';

const { heading, guide } = getSeoData('/pdf-splitter');

function DownloadLink({ file, className, children }) {
  const attachDownload = useCallback((link) => {
    if (!link) return;
    const url = URL.createObjectURL(file.blob);
    link.href = url;
    return () => URL.revokeObjectURL(url);
  }, [file.blob]);

  return (
    <a ref={attachDownload} download={file.name} className={className}>
      <Download size={18} aria-hidden="true" /> {children}
    </a>
  );
}

export default function PdfSplitter() {
  const [source, setSource] = useState(null);
  const [pageMode, setPageMode] = useState('all');
  const [pageSelection, setPageSelection] = useState('');
  const [downloadMode, setDownloadMode] = useState('zip');
  const [filenamePrefix, setFilenamePrefix] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [job, setJob] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const dragDepth = useRef(0);
  const pagesInput = useRef(null);

  const filenameBase = source?.name.replace(/\.pdf$/i, '') || 'document';
  const pageCount = source?.pdf.getPageCount();
  const isBusy = job !== null;

  async function chooseFiles(files) {
    if (isBusy || files.length === 0) return;
    setError(null);
    setResult(null);

    if (files.length !== 1) {
      setError({ message: 'Choose one PDF at a time.' });
      return;
    }

    const file = files[0];
    setSource(null);
    setPageSelection('');
    setJob({ type: 'loading' });
    try {
      const pdf = await loadPdf(file);
      setSource({ name: file.name, pdf });
    } catch (error) {
      setError({ message: error.message });
    } finally {
      setJob(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!source || isBusy) return;
    setError(null);
    setResult(null);

    let pages;
    try {
      pages = pageMode === 'all'
        ? source.pdf.getPageIndices().map((index) => index + 1)
        : parsePageSelection(pageSelection, pageCount);
    } catch (error) {
      setError({ field: 'pages', message: error.message });
      pagesInput.current.focus();
      return;
    }

    const total = pages.length;
    setJob({ type: 'splitting', total, completed: 0 });
    try {
      const files = await splitPdfPages(
        source.pdf, pages, filenamePrefix.trim() || filenameBase, downloadMode,
        (completed) => setJob({ type: 'splitting', total, completed }),
      );
      setResult({ files, total, downloadMode });
    } catch {
      setError({ message: 'Could not split this PDF. Try again or choose another file.' });
    } finally {
      setJob(null);
    }
  }

  return (
    <Layout title={heading} subtitle="Save each page as a separate PDF. Your file stays in your browser.">
      <div className="pdf-splitter">
        <form className="pdf-splitter-grid" onSubmit={handleSubmit}>
          <section className="pdf-splitter-panel" aria-labelledby="pdf-splitter-source">
            <h2 id="pdf-splitter-source">Source PDF</h2>
            <label
              className={`drop-zone pdf-splitter-drop${dragActive ? ' active' : ''}`}
              onDragEnter={(event) => {
                event.preventDefault();
                dragDepth.current += 1;
                if (!isBusy) setDragActive(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                dragDepth.current = Math.max(0, dragDepth.current - 1);
                if (dragDepth.current === 0) setDragActive(false);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = isBusy ? 'none' : 'copy';
              }}
              onDrop={(event) => {
                event.preventDefault();
                dragDepth.current = 0;
                setDragActive(false);
                chooseFiles(event.dataTransfer.files);
              }}
            >
              <span className="pdf-splitter-upload-icon"><UploadCloud size={26} aria-hidden="true" /></span>
              <span>Drop a PDF here</span>
              <span className="btn btn-secondary">{source ? 'Choose another PDF' : 'Choose PDF'}</span>
              <input
                type="file" accept=".pdf,application/pdf" className="file-input" disabled={isBusy}
                aria-label={source ? 'Choose another PDF' : 'Choose PDF'}
                onChange={(event) => {
                  chooseFiles(Array.from(event.target.files));
                  event.target.value = '';
                }}
              />
            </label>
            {job?.type === 'loading' && <p className="pdf-splitter-note" role="status">Reading PDF…</p>}
            {source && (
              <div className="pdf-splitter-source" role="status">
                <FileText size={22} aria-hidden="true" />
                <div>
                  <strong>{source.name}</strong>
                  <p className="pdf-splitter-note">{pageCount} {pageCount === 1 ? 'page' : 'pages'}</p>
                </div>
              </div>
            )}
          </section>

          <section className="pdf-splitter-panel" aria-labelledby="pdf-splitter-options">
            <h2 id="pdf-splitter-options">Split options</h2>
            <fieldset disabled={isBusy} className="pdf-splitter-options" onChange={() => {
              setError(null);
              setResult(null);
            }}>
              <fieldset>
                <legend>Pages to split</legend>
                <div className="pdf-splitter-choices">
                  <label><input type="radio" name="split-pages" checked={pageMode === 'all'} onChange={() => setPageMode('all')} /> All pages</label>
                  <label><input type="radio" name="split-pages" checked={pageMode === 'selected'} onChange={() => setPageMode('selected')} /> Selected pages</label>
                </div>
              </fieldset>
              {pageMode === 'selected' && (
                <div className="pdf-splitter-field">
                  <label htmlFor="pdf-splitter-pages">Pages</label>
                  <input
                    ref={pagesInput} id="pdf-splitter-pages" type="text" placeholder="1, 3-5" value={pageSelection}
                    onChange={(event) => setPageSelection(event.target.value)}
                    aria-invalid={error?.field === 'pages' || undefined}
                    aria-describedby={`pdf-splitter-page-hint${error?.field === 'pages' ? ' pdf-splitter-error' : ''}`}
                  />
                  <p id="pdf-splitter-page-hint" className="pdf-splitter-note">Enter page numbers and ranges separated by commas.</p>
                </div>
              )}
              <fieldset>
                <legend>Download format</legend>
                <div className="pdf-splitter-choices">
                  <label><input type="radio" name="split-download" checked={downloadMode === 'zip'} onChange={() => setDownloadMode('zip')} /> ZIP archive</label>
                  <label><input type="radio" name="split-download" checked={downloadMode === 'individual'} onChange={() => setDownloadMode('individual')} /> Individual PDFs</label>
                </div>
              </fieldset>
              <div className="pdf-splitter-field">
                <label htmlFor="pdf-splitter-prefix">Filename prefix</label>
                <input
                  id="pdf-splitter-prefix" type="text" value={filenamePrefix} placeholder={filenameBase}
                  onChange={(event) => setFilenamePrefix(event.target.value)} aria-describedby="pdf-splitter-filename-hint"
                />
                <p id="pdf-splitter-filename-hint" className="pdf-splitter-note">Optional. Files keep their original page numbers.</p>
              </div>
            </fieldset>
            <button type="submit" className="btn btn-primary pdf-splitter-submit" disabled={!source || isBusy}>
              <Scissors size={18} aria-hidden="true" /> {job?.type === 'splitting' ? 'Splitting PDF…' : 'Split PDF'}
            </button>
          </section>
        </form>

        {error && <p id="pdf-splitter-error" className="error-message" role="alert">{error.message}</p>}
        {job?.type === 'splitting' && (
          <div className="pdf-splitter-progress">
            <p role="status">
              {job.completed === job.total && downloadMode === 'zip'
                ? 'Preparing ZIP archive…'
                : `Copied ${job.completed} of ${job.total} pages`}
            </p>
            <progress aria-label="PDF splitting progress" value={job.completed} max={job.total} />
          </div>
        )}
        {result && (
          <section className="pdf-splitter-panel pdf-splitter-results" aria-labelledby="pdf-splitter-results">
            <h2 id="pdf-splitter-results">Downloads</h2>
            <p className="pdf-splitter-note" role="status">{result.total} {result.total === 1 ? 'page' : 'pages'} ready to download.</p>
            {result.downloadMode === 'zip' ? (
              <DownloadLink file={result.files[0]} className="btn btn-primary">Download ZIP</DownloadLink>
            ) : (
              <ul>
                {result.files.map((file) => (
                  <li key={file.name}><DownloadLink file={file} className="pdf-splitter-download">{file.name}</DownloadLink></li>
                ))}
              </ul>
            )}
          </section>
        )}
        <section className="pdf-splitter-guide" aria-labelledby="pdf-splitter-guide">
          <h2 id="pdf-splitter-guide">{guide.heading}</h2>
          <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
      </div>
    </Layout>
  );
}
