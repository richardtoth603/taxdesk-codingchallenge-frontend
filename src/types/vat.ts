export interface VatCategorySummary {
  vatRate: number;
  categoryLabel: string;
  transactionCount: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  isStandardHungarianRate: boolean;
}

export interface VatDeclarationReport {
  reportId: string;
  generatedAtUtc: string;
  periodStart: string | null;
  periodEnd: string | null;
  categories: VatCategorySummary[];
  totalTransactionCount: number;
  grandTotalNet: number;
  grandTotalVat: number;
  grandTotalGross: number;
  warnings: string[];
  sourceFileName: string;
}

export interface ApiError {
  error: string;
  correlationId?: string;
}
