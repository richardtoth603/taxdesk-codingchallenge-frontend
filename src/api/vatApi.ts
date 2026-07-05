import type { VatDeclarationReport, ApiError } from '../types/vat';

const MAX_CLIENT_FILE_SIZE = 5 * 1024 * 1024; // 5 MB, mirrors backend limit
const ALLOWED_EXTENSIONS = ['.csv'];

export class ClientValidationError extends Error {}

/**
 * Client-side pre-checks. These are a UX convenience only — the backend
 * re-validates everything independently and must never be bypassed by trusting the client.
 */
export function validateFileBeforeUpload(file: File): void {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasAllowedExtension) {
    throw new ClientValidationError(`Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`);
  }
  if (file.size === 0) {
    throw new ClientValidationError('The selected file is empty.');
  }
  if (file.size > MAX_CLIENT_FILE_SIZE) {
    throw new ClientValidationError(
      `File is too large (max ${MAX_CLIENT_FILE_SIZE / 1024 / 1024} MB).`
    );
  }
}

async function extractError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ApiError;
    return data.error ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export async function processVatFile(file: File): Promise<VatDeclarationReport> {
  const formData = new FormData();
  formData.append('File', file);

  const response = await fetch('https://taxdesk-codingchallenge-backend-hdfefdehfccqd8ce.polandcentral-01.azurewebsites.net/api/vat/process', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractError(response));
  }

  return (await response.json()) as VatDeclarationReport;
}

export async function downloadVatPdf(file: File): Promise<void> {
  const formData = new FormData();
  formData.append('File', file);

  const response = await fetch('https://taxdesk-codingchallenge-backend-hdfefdehfccqd8ce.polandcentral-01.azurewebsites.net/api/vat/process/pdf', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractError(response));
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `afa-bevallas-osszesito-${Date.now()}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
