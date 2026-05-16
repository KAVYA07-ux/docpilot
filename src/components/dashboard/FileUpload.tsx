'use client'

import { useState, useRef, useMemo } from 'react'
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react'
import * as XLSX from 'xlsx'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

function extractMonth(header: string, index: number) {
  // Try to match VAL_YYYYMM or YYYYMM format exactly
  const valMatch = header.match(/(?:VAL_)?(20\d{2})(0[1-9]|1[0-2])/i);
  if (valMatch) return `${valMatch[1]}-${valMatch[2]}-01`;
  
  // Try MM/YYYY or YYYY-MM
  const genericMatch = header.match(/(20\d{2})[- \/](0[1-9]|1[0-2])|(0[1-9]|1[0-2])[- \/](20\d{2})/);
  if (genericMatch) {
    const year = genericMatch[1] || genericMatch[4];
    const month = genericMatch[2] || genericMatch[3];
    return `${year}-${month}-01`;
  }

  // Try Excel Serial Date (e.g. 45383 for April 2024)
  const excelMatch = header.match(/\b(4[0-9]{4})\b/);
  if (excelMatch) {
    const serial = parseInt(excelMatch[1]);
    const d = new Date(Math.round((serial - 25569) * 86400 * 1000));
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
  }
  
  // Fallback to text months (Jan 25, April-2025, etc)
  const match = header.match(/(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[- \/]*\d{2,4}/i);
  if (match) {
    const d = new Date(match[0]);
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
  }
  
  // Try to find ANY 4 digit year to at least get the year right
  const yearMatch = header.match(/\b(202[0-9])\b/);
  if (yearMatch) return `${yearMatch[1]}-01-01`;

  // ULTIMATE FALLBACK: Assign sequential months based on the column index!
  // This guarantees that 12 columns will span 12 months, enabling MoM Growth calculations!
  const fallbackDate = new Date();
  fallbackDate.setMonth(fallbackDate.getMonth() + index);
  return fallbackDate.toISOString().split('T')[0];
}

export function FileUpload({ regionId, userId }: { regionId: string, userId: string }) {
  const [isDragging, setIsDragging] = useState(false)
  const [status, setStatus] = useState<'idle' | 'parsing' | 'uploading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const [mappingStep, setMappingStep] = useState(false)
  const [deepHeaders, setDeepHeaders] = useState<string[]>([])
  const [rawData, setRawData] = useState<any[][]>([])
  const [selectedZone, setSelectedZone] = useState<number>(-1)
  const [selectedRep, setSelectedRep] = useState<number>(-1)
  const [selectedProduct, setSelectedProduct] = useState<number>(-1)
  const [selectedRevenueCols, setSelectedRevenueCols] = useState<number[]>([])
  const [dataStartRow, setDataStartRow] = useState<number>(6) // Default to 6 for the specific Excel structure

  const currentDeepHeaders = useMemo(() => {
    if (!rawData || rawData.length === 0) return [];
    let maxCols = 0;
    for (let i = 0; i < Math.min(20, rawData.length); i++) {
       if (rawData[i] && rawData[i].length > maxCols) {
          maxCols = rawData[i].length;
       }
    }
    const numCols = Math.min(150, maxCols || 10);
    
    const generatedHeaders = [];
    const headerLimit = Math.max(1, dataStartRow - 1); 
    let lastValidHeader = "";

    for (let col = 0; col < numCols; col++) {
      let colText = [];
      for (let row = 0; row < Math.min(headerLimit, rawData.length); row++) {
         const cell = rawData[row]?.[col];
         if (cell !== undefined && cell !== null && String(cell).trim() !== '') {
           colText.push(String(cell).trim());
         }
      }
      
      let finalHeader = colText.length > 0 ? colText.join(' | ') : "";
      if (finalHeader) {
         lastValidHeader = finalHeader;
      } else {
         finalHeader = lastValidHeader ? `${lastValidHeader} (Merged)` : `Empty Column ${col}`;
      }
      
      generatedHeaders.push(finalHeader);
    }
    return generatedHeaders;
  }, [rawData, dataStartRow]);

  const handleRevToggle = (index: number, isChecked: boolean) => {
    if (isChecked) {
      setSelectedRevenueCols(prev => [...prev, index])
    } else {
      setSelectedRevenueCols(prev => prev.filter(i => i !== index))
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const processFile = async (file: File) => {
    if (!regionId) {
      setStatus('error')
      setMessage('No region assigned to your account.')
      return
    }

    setStatus('parsing')
    setMessage('Reading Excel file...')

    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array', cellDates: true })
      
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      
      // Convert to array of arrays to handle messy headers
      const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
      
      if (!rawData || rawData.length === 0) {
        throw new Error('Spreadsheet is empty.')
      }

      setRawData(rawData)
      setMappingStep(true)

    } catch (err: any) {
      console.error(err)
      setStatus('error')
      setMessage(err.message || 'Failed to read file.')
    }
  }

  const handleImport = async () => {
    if (selectedRevenueCols.length === 0) {
      alert("Please select at least one Revenue column!")
      return;
    }

    setStatus('uploading')
    setMessage(`Uploading rows...`)
    setMappingStep(false)

    try {
      const formattedData = []

      // Start explicitly from the user-defined row (1-indexed to 0-indexed)
      const startIdx = Math.max(0, dataStartRow - 1)
      for (let i = startIdx; i < rawData.length; i++) {
        const row = rawData[i]
        
        // Skip entirely empty rows
        if (!row || row.length === 0 || row.every((cell: any) => cell === undefined || cell === null || cell === '')) {
          continue
        }

        const zoneName = selectedZone !== -1 ? row[selectedZone] : null
        const repName = selectedRep !== -1 ? row[selectedRep] : 'Unknown'
        const product = selectedProduct !== -1 ? row[selectedProduct] : 'Unknown'
        
        // Strict header skipping
        const repString = String(repName).toUpperCase()
        if (repString.includes('REGN_CD') || repString.includes('REGION') || repString.includes('REP NAME')) {
          continue
        }
        
        // Iterate over exactly the chosen columns
        for (const revColIndex of selectedRevenueCols) {
          const rawRev = row[revColIndex]
          
          // Strict empty check
          if (rawRev === undefined || rawRev === null || String(rawRev).trim() === '') continue
          
          // Anti-Header Safeguard: If the cell contains any letters, it's a header or text, NOT revenue!
          // This prevents "VAL_202504" from being parsed as $202,504 if the user selects the wrong start row.
          if (/[a-zA-Z]/.test(String(rawRev))) continue

          const revenue = parseFloat(String(rawRev).replace(/[^0-9.-]+/g, ""))
          
          if (isNaN(revenue)) continue // Skip headers/empty cells for this month
          
          const monthStr = extractMonth(currentDeepHeaders[revColIndex], revColIndex)

          formattedData.push({
            region_id: regionId,
            sales_rep_name: repName ? String(repName) : 'Unknown',
            product_name: product ? String(product) : 'Unknown',
            zone_name: zoneName ? String(zoneName) : null,
            units_sold: 0,
            revenue: revenue,
            month: monthStr,
            created_by: userId
          })
        }
      }

      // Insert into Supabase in chunks to avoid payload limits if file is massive
      const supabase = createClient()
      
      // CLEAR ALL EXISTING DATA FOR THIS REGION BEFORE IMPORTING!
      // This ensures the workspace is completely clean every single time!
      const { error: deleteError } = await supabase.from('sales_data').delete().eq('region_id', regionId);
      if (deleteError) {
         console.error("Failed to clear old data:", deleteError)
         throw new Error("Failed to clear old data from workspace.")
      }

      const chunkSize = 500;
      for (let i = 0; i < formattedData.length; i += chunkSize) {
        const chunk = formattedData.slice(i, i + chunkSize);
        const { error } = await supabase.from('sales_data').insert(chunk)
        if (error) {
          console.error("Supabase Insert Error:", error)
          throw new Error(error.message || 'Database rejected the data.')
        }
      }

      setStatus('success')
      setMessage(`Successfully uploaded ${formattedData.length} records!`)
      
      // Refresh the page data
      setTimeout(() => {
        router.refresh()
        setStatus('idle')
      }, 2000)

    } catch (err: any) {
      console.error(err)
      setStatus('error')
      setMessage(err.message || 'Failed to process file.')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  if (mappingStep) {
    return (
      <div className="w-full h-full bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col">
        <h2 className="text-2xl font-outfit font-bold text-white mb-6">Map Your Columns</h2>
        <p className="text-gray-400 mb-8">Please tell DocPilot exactly which columns to pull from your Excel file.</p>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Zone Column (e.g. ZONE_DSCR)</label>
              <select 
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white"
                value={selectedZone}
                onChange={e => setSelectedZone(Number(e.target.value))}
              >
                <option value={-1}>-- None --</option>
                {currentDeepHeaders.map((h, i) => <option key={i} value={i}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Sales Rep / Associate Column (e.g. NO_MR)</label>
              <select 
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white"
                value={selectedRep}
                onChange={e => setSelectedRep(Number(e.target.value))}
              >
                <option value={-1}>-- None --</option>
                {currentDeepHeaders.map((h, i) => <option key={i} value={i}>{h}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Region Column (e.g. REGN_CD)</label>
              <select 
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white"
                value={selectedProduct} // We are repurposing product for Region since dashboard expects Rep for NO_MR
                onChange={e => setSelectedProduct(Number(e.target.value))}
              >
                <option value={-1}>-- None --</option>
                {currentDeepHeaders.map((h, i) => <option key={i} value={i}>{h}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Data Starts On Row (Excel Row #)</label>
              <input 
                type="number"
                min="2"
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white"
                value={dataStartRow}
                onChange={e => setDataStartRow(Number(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">Changing this updates the column names above!</p>
            </div>
          </div>

          <div className="mt-8">
            <label className="block text-sm font-medium text-gray-300 mb-3">Select Net Sales Revenue Columns (12 Months)</label>
            <div className="bg-black/30 border border-white/10 p-4 rounded-lg max-h-72 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentDeepHeaders.map((h, i) => {
                 const previewValue = rawData[Math.max(0, dataStartRow - 1)]?.[i];
                 const displayValue = previewValue !== undefined ? String(previewValue).substring(0, 20) : 'Empty';
                 return (
                   <label key={i} className="flex items-start gap-3 p-2 hover:bg-white/5 rounded cursor-pointer">
                     <input 
                       type="checkbox" 
                       className="mt-1"
                       checked={selectedRevenueCols.includes(i)}
                       onChange={(e) => handleRevToggle(i, e.target.checked)} 
                     /> 
                     <div className="flex flex-col">
                       <span className="text-sm text-gray-200">{h}</span>
                       <span className="text-xs text-emerald-400 mt-1">Preview (Row {dataStartRow}): {displayValue}</span>
                     </div>
                   </label>
                 )
              })}
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <button 
              onClick={handleImport}
              className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              Start Import <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div 
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-4 w-full min-h-[300px]
          ${isDragging ? 'border-primary bg-primary/10 scale-105' : 'border-white/20 hover:border-white/40 hover:bg-white/5'}
          ${status === 'parsing' || status === 'uploading' ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (fileInputRef.current) {
            fileInputRef.current.click()
          }
        }}
      >
        <input 
          type="file" 
          accept=".xlsx, .xls, .csv" 
          className="hidden" 
          ref={fileInputRef}
          onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
          onChange={handleChange}
        />
        
        {status === 'idle' && (
          <>
            <div className="p-4 rounded-full bg-white/5 text-primary-light">
              <UploadCloud size={32} />
            </div>
            <div>
              <p className="font-medium text-white">Click or drag Excel file to upload</p>
              <p className="text-sm text-gray-400 mt-1">Supports .xlsx, .xls, .csv</p>
            </div>
          </>
        )}

        {(status === 'parsing' || status === 'uploading') && (
          <>
            <div className="p-4 rounded-full bg-white/5 text-primary-light animate-spin">
              <Loader2 size={32} />
            </div>
            <div>
              <p className="font-medium text-white">{message}</p>
            </div>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="p-4 rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle size={32} />
            </div>
            <div>
              <p className="font-medium text-emerald-400">{message}</p>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="p-4 rounded-full bg-red-500/20 text-red-400">
              <AlertCircle size={32} />
            </div>
            <div>
              <p className="font-medium text-red-400">Upload Failed</p>
              <p className="text-sm text-red-400/80 mt-1">{message}</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
