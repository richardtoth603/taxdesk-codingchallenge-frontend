import type { VatDeclarationReport } from '../types/vat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle } from 'lucide-react';

interface Props {
  report: VatDeclarationReport;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat('hu-HU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  return value;
}

export default function VatReportView({ report }: Props) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">ÁFA bevallás összesítő / VAT Declaration Summary</CardTitle>
              <div className="mt-4 space-y-2 text-sm">
                <p className="text-muted-foreground">
                  Forrásfájl / Source file: <span className="font-semibold text-foreground">{report.sourceFileName}</span>
                </p>
                <p className="text-muted-foreground">
                  Időszak / Period: {formatDate(report.periodStart)} – {formatDate(report.periodEnd)}
                </p>
              </div>
            </div>
            <div className="text-right text-sm space-y-2">
              <p className="text-muted-foreground">Riport ID: <span className="font-semibold text-foreground">{report.reportId}</span></p>
              <p className="text-muted-foreground">Tételek / Transactions: <span className="font-semibold text-foreground">{report.totalTransactionCount}</span></p>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>VAT Rates Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ÁFA kulcs / VAT rate</TableHead>
                <TableHead className="text-right">Db / Count</TableHead>
                <TableHead className="text-right">Nettó / Net (HUF)</TableHead>
                <TableHead className="text-right">ÁFA / VAT (HUF)</TableHead>
                <TableHead className="text-right">Bruttó / Gross (HUF)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.categories.map((cat) => (
                <TableRow
                  key={cat.vatRate}
                  className={!cat.isStandardHungarianRate ? 'bg-destructive/5' : ''}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {cat.categoryLabel}
                      {!cat.isStandardHungarianRate && (
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{cat.transactionCount}</TableCell>
                  <TableCell className="text-right">{formatMoney(cat.totalNet)}</TableCell>
                  <TableCell className="text-right">{formatMoney(cat.totalVat)}</TableCell>
                  <TableCell className="text-right">{formatMoney(cat.totalGross)}</TableCell>
                </TableRow>
              ))}
              <TableRow className="font-semibold bg-muted/50">
                <TableCell>Mindösszesen / Total</TableCell>
                <TableCell className="text-right">{report.totalTransactionCount}</TableCell>
                <TableCell className="text-right">{formatMoney(report.grandTotalNet)}</TableCell>
                <TableCell className="text-right">{formatMoney(report.grandTotalVat)}</TableCell>
                <TableCell className="text-right">{formatMoney(report.grandTotalGross)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {report.warnings.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Figyelmeztetések / Warnings ({report.warnings.length})</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {report.warnings.slice(0, 20).map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
