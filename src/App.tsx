import { useState } from 'react';
import FileUploadForm from './components/FileUploadForm';
import VatReportView from './components/VatReportView';
import type { VatDeclarationReport } from './types/vat';
import './App.css';
import { useDownloadVatPdf, useProcessVatFile } from './api/hooks/vatApiHooks';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, FileText, Download } from 'lucide-react';

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [report, setReport] = useState<VatDeclarationReport | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mutateAsync: processFileMutate } = useProcessVatFile();
  const { mutateAsync: downloadPdfMutate } = useDownloadVatPdf();

  function handleFileSelected(file: File) {
    setSelectedFile(file);
    setReport(null);
    setError(null);
  }

  async function handleProcess() {
    if (!selectedFile) return;
    setIsProcessing(true);
    setError(null);
    setReport(null);
    try {
      const result = await processFileMutate(selectedFile);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process the file.');
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleDownloadPdf() {
    if (!selectedFile) return;
    setIsDownloading(true);
    setError(null);
    try {
      await downloadPdfMutate(selectedFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate the PDF.');
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-foreground">Hungarian VAT Declaration Processor</h1>
          <p className="text-muted-foreground mt-2">
            Upload an invoice/transaction CSV file to generate an ÁFA bevallás summary report.
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <FileUploadForm
          onFileSelected={handleFileSelected}
          selectedFile={selectedFile}
          disabled={isProcessing || isDownloading}
        />

        <div className="flex gap-3">
          <Button
            onClick={handleProcess}
            disabled={!selectedFile || isProcessing}
            size="lg"
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            {isProcessing ? 'Processing…' : 'Generate report'}
          </Button>
          <Button
            onClick={handleDownloadPdf}
            disabled={!selectedFile || isDownloading}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            {isDownloading ? 'Preparing PDF…' : 'Download PDF'}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {report && <VatReportView report={report} />}
      </main>

      <footer className="border-t bg-card mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-sm text-muted-foreground">
            This tool produces a summary to help prepare a NAV VAT return; it is not itself an officially
            submittable declaration.
          </p>
        </div>
      </footer>
    </div>
  );
}
