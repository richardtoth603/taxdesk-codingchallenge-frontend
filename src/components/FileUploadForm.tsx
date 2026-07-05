import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { validateFileBeforeUpload, ClientValidationError } from '../api/vatApi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  onFileSelected: (file: File) => void;
  selectedFile: File | null;
  disabled: boolean;
}

export default function FileUploadForm({ onFileSelected, selectedFile, disabled }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined | null) {
    setLocalError(null);
    if (!file) return;
    try {
      validateFileBeforeUpload(file);
      onFileSelected(file);
    } catch (err) {
      if (err instanceof ClientValidationError) {
        setLocalError(err.message);
      } else {
        setLocalError('Could not read the selected file.');
      }
    }
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0]);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload VAT Declaration File</CardTitle>
        <CardDescription>
          Upload a CSV file containing your invoice data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={cn(
            'relative rounded-lg border-2 border-dashed transition-colors',
            dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50',
            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={onInputChange}
            disabled={disabled}
            className="hidden"
            aria-label="Upload CSV file"
          />
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="font-medium text-foreground">
              {selectedFile ? selectedFile.name : 'Drag & drop your CSV file here, or click to browse'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Expected columns: InvoiceNumber, IssueDate, PartnerName, NetAmount, VatRate, GrossAmount (optional). Max 5&nbsp;MB.
            </p>
          </div>
        </div>

        {localError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{localError}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
