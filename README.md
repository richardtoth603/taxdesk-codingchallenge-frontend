# Frontend
React + TypeScript + Vite client for the VAT Declaration Processor. Using React Query for API handling + Tailwind with ShadCn for UI

## 📥 Input File Format

Upload a CSV file with the following structure:

```csv
InvoiceNumber,IssueDate,PartnerName,NetAmount,VatRate,GrossAmount
INV-2026-0001,2026-06-02,Kovacs Kft.,100000,27,127000
INV-2026-0002,2026-06-03,Smith Ltd.,50000,0.18,59000
```

### Column Reference

| Column | Format | Notes |
|--------|--------|-------|
| `InvoiceNumber` | String | Unique invoice identifier |
| `IssueDate` | `yyyy-MM-dd`, `dd.MM.yyyy`, or `dd/MM/yyyy` | Invoice issue date |
| `PartnerName` | String | Business partner name |
| `NetAmount` | Decimal | Net amount (`.` or `,` as separator) |
| `VatRate` | `0.27` or `27` | VAT rate as fraction or percentage |
| `GrossAmount` | Decimal | *(Optional)* Gross amount; auto-computed if omitted |


### Frontend Security

- **Client-side validation** (`api/vatApi.ts`)
  - Type and size checks for UX convenience
  - **Never replaces** backend validation — always redundant, never primary
  - Client checks can always be bypassed

- **XSS prevention:**
  - All rendered numbers/text use React's automatic escaping
  - No `dangerouslySetInnerHTML` anywhere
  - Parsed CSV content cannot inject markup
