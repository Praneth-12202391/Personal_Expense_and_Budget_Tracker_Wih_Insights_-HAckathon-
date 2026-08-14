import { useState } from 'react'
import { Upload, FileText, Download, AlertCircle, CheckCircle2, Loader2, IndianRupee } from 'lucide-react'
import Modal from './Modal'

export default function UploadModal({ open, onClose, onImportSuccess }) {
  const [file, setFile] = useState(null)
  const [parsedRows, setParsedRows] = useState([])
  const [parseError, setParseError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [importSummary, setImportSummary] = useState(null)

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) throw new Error('CSV file is empty.')

    const header = lines[0].toLowerCase().split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''))
    
    // Check key columns
    const dateIdx = header.findIndex((h) => h.includes('date'))
    const typeIdx = header.findIndex((h) => h.includes('type'))
    const amountIdx = header.findIndex((h) => h.includes('amount') || h.includes('price') || h.includes('cost'))
    const catIdx = header.findIndex((h) => h.includes('cat') || h.includes('name'))
    const noteIdx = header.findIndex((h) => h.includes('note') || h.includes('desc') || h.includes('memo'))

    const rows = []
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''))
      if (parts.length < 2) continue

      const amountVal = amountIdx !== -1 ? Number(parts[amountIdx]) : Number(parts[1])
      if (isNaN(amountVal) || amountVal <= 0) continue

      rows.push({
        date: dateIdx !== -1 ? parts[dateIdx] : parts[0] || new Date().toISOString().slice(0, 10),
        type: typeIdx !== -1 ? parts[typeIdx] : 'expense',
        amount: amountVal,
        category: catIdx !== -1 ? parts[catIdx] : 'General',
        note: noteIdx !== -1 ? parts[noteIdx] : (parts[4] || 'CSV Import')
      })
    }

    if (rows.length === 0) throw new Error('No valid transaction rows found in CSV.')
    return rows
  }

  function handleFileChange(e) {
    const selected = e.target.files?.[0]
    if (!selected) return

    setFile(selected)
    setParseError('')
    setImportSummary(null)

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const text = evt.target.result
        const rows = parseCSV(text)
        setParsedRows(rows)
      } catch (err) {
        setParseError(err.message || 'Failed to parse CSV file.')
        setParsedRows([])
      }
    }
    reader.readAsText(selected)
  }

  function downloadSampleCSV() {
    const sampleContent =
      'Date,Type,Amount,Category,Note\n' +
      '2026-08-01,income,50000,Salary,Monthly Salary Paycheck\n' +
      '2026-08-05,expense,2000,Food & Dining,Groceries & Restaurant\n' +
      '2026-08-06,expense,15000,Rent & Housing,Apartment Rent\n' +
      '2026-08-10,expense,3000,Transport,Fuel & Cabs\n'

    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', 'sample_transaction_history.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  async function handleConfirmImport() {
    if (parsedRows.length === 0) return
    setSubmitting(true)
    try {
      const summary = await onImportSuccess(parsedRows)
      setImportSummary(summary)
      setTimeout(() => {
        setFile(null)
        setParsedRows([])
        setImportSummary(null)
        onClose()
      }, 1800)
    } catch (err) {
      setParseError(err.message || 'Import failed. Please check your data.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleReset() {
    setFile(null)
    setParsedRows([])
    setParseError('')
    setImportSummary(null)
  }

  return (
    <Modal open={open} onClose={onClose} title="Upload Transaction History (CSV)">
      <div className="space-y-4">
        {importSummary ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 size={40} className="text-success mx-auto" />
            <h3 className="text-lg font-semibold text-ink">Import Completed Successfully!</h3>
            <p className="text-sm text-ink-muted">
              Imported <strong>{importSummary.importedCount}</strong> transaction{importSummary.importedCount > 1 ? 's' : ''}.
              {importSummary.categoriesCreatedCount > 0 && (
                <> Auto-created <strong>{importSummary.categoriesCreatedCount}</strong> new category/categories.</>
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between bg-bg-soft p-3 rounded-lg border border-line">
              <div className="text-xs text-ink-muted">
                Need a template? Download our ready-to-use CSV file format.
              </div>
              <button
                type="button"
                onClick={downloadSampleCSV}
                className="btn-ghost text-xs text-brand flex items-center gap-1.5 font-medium hover:underline"
              >
                <Download size={14} /> Sample CSV
              </button>
            </div>

            {!file ? (
              <label className="border-2 border-dashed border-line hover:border-brand bg-bg rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors text-center group">
                <Upload size={32} className="text-ink-faint group-hover:text-brand transition-colors mb-2" />
                <span className="text-sm font-medium text-ink">Click to upload or drag & drop CSV file</span>
                <span className="text-xs text-ink-muted mt-1">Accepts .csv files with Date, Type, Amount (₹), Category, Note</span>
                <input type="file" accept=".csv,.txt" onChange={handleFileChange} className="hidden" />
              </label>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-white border border-line p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-brand" />
                    <div>
                      <div className="text-sm font-medium">{file.name}</div>
                      <div className="text-xs text-ink-muted">{parsedRows.length} transaction rows detected</div>
                    </div>
                  </div>
                  <button type="button" onClick={handleReset} className="text-xs text-critical hover:underline">
                    Change file
                  </button>
                </div>

                {parseError && (
                  <div className="flex items-center gap-2 text-xs text-critical bg-critical-soft p-3 rounded-lg">
                    <AlertCircle size={15} />
                    <span>{parseError}</span>
                  </div>
                )}

                {parsedRows.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-ink-muted uppercase">Preview ({parsedRows.length} records)</div>
                    <div className="max-h-48 overflow-y-auto border border-line rounded-lg text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-bg font-medium text-ink-muted sticky top-0">
                          <tr>
                            <th className="p-2 border-b border-line">Date</th>
                            <th className="p-2 border-b border-line">Type</th>
                            <th className="p-2 border-b border-line">Amount</th>
                            <th className="p-2 border-b border-line">Category</th>
                            <th className="p-2 border-b border-line">Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          {parsedRows.slice(0, 10).map((r, idx) => (
                            <tr key={idx} className="border-b border-line/50 hover:bg-bg/50">
                              <td className="p-2">{r.date}</td>
                              <td className="p-2 capitalize font-medium">{r.type}</td>
                              <td className="p-2 font-mono font-medium">₹{r.amount.toLocaleString('en-IN')}</td>
                              <td className="p-2">{r.category}</td>
                              <td className="p-2 text-ink-muted truncate max-w-[120px]">{r.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {parsedRows.length > 10 && (
                        <div className="text-center text-[11px] text-ink-muted py-1.5 bg-bg/50 border-t border-line">
                          + {parsedRows.length - 10} more rows
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" className="btn-ghost" onClick={onClose} disabled={submitting}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleConfirmImport}
                    disabled={submitting || parsedRows.length === 0}
                  >
                    {submitting ? (
                      <><Loader2 size={15} className="animate-spin" /> Importing…</>
                    ) : (
                      `Import ${parsedRows.length} Transactions`
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
