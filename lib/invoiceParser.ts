export interface LineItem {
  description: string;
  hsnCode: string;
  quantity: string;
  unitPrice: string;
  total: string;
  id?: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  vendorName: string;
  vendorAddress: string;
  billToName: string;
  billToAddress: string;
  billToGst: string;
  lineItems: LineItem[];
  subtotal: string;
  cgst: string;
  sgst: string;
  tax: string;
  grandTotal: string;
  paymentTerms: string;
  confidence: Record<keyof Omit<InvoiceData, 'lineItems' | 'confidence'>, number>;
}

export function parseInvoiceText(rawText: string): InvoiceData {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const text = rawText;
  
  const data: InvoiceData = {
    invoiceNumber: '',
    invoiceDate: '',
    dueDate: '',
    vendorName: '',
    vendorAddress: '',
    billToName: '',
    billToAddress: '',
    billToGst: '',
    lineItems: [],
    subtotal: '',
    cgst: '',
    sgst: '',
    tax: '',
    grandTotal: '',
    paymentTerms: '',
    confidence: {} as Record<keyof Omit<InvoiceData, 'lineItems' | 'confidence'>, number>
  };
  
  const fields: Array<keyof Omit<InvoiceData, 'lineItems' | 'confidence'>> = [
    'invoiceNumber', 'invoiceDate', 'dueDate', 'vendorName', 'vendorAddress',
    'billToName', 'billToAddress', 'billToGst', 'subtotal', 'cgst', 'sgst', 'tax', 'grandTotal', 'paymentTerms'
  ];
  
  fields.forEach(f => {
    data.confidence[f] = 0;
  });

  // 1. Invoice Number
  const invoiceNoPatterns = [
    /invoice\s*no\s*[:.-]?\s*([A-Za-z0-9\/_-]+)/i,
    /proforma\s*invoice\s*[:.-]?\s*([A-Za-z0-9\/_-]+)/i,
    /(?:invoice\s*(?:no|number|#)?|inv\s*#?|bill\s*(?:no|number|#)?)\s*[:.-]?\s*([A-Za-z0-9\/_-]+)/i
  ];
  for (const pattern of invoiceNoPatterns) {
    const match = text.match(pattern);
    if (match && match[1] && match[1].length > 2) {
      data.invoiceNumber = match[1].trim();
      data.confidence.invoiceNumber = 0.95;
      break;
    }
  }

  // 2. Invoice Date
  const datePatterns = [
    /dated\s*[:.-]?\s*(\d{1,2}[-/.\s][A-Za-z0-9]{3,9}[-/.\s]\d{2,4})/i,
    /(?:invoice\s*date|date|dated)\s*[:.-]?\s*(\d{1,2}[-/.\s][A-Za-z0-9]{3,9}[-/.\s]\d{2,4})/i,
    /(?:invoice\s*date|date|dated)\s*[:.-]?\s*(\d{1,2}[-/.\s]\d{1,2}[-/.\s]\d{2,4})/i
  ];
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      data.invoiceDate = match[1].trim();
      data.confidence.invoiceDate = 0.95;
      break;
    }
  }

  // 3. Due Date
  const dueDatePatterns = [
    /(?:due\s*date|due)\s*[:.-]?\s*(\d{1,2}[-/.\s][A-Za-z0-9]{3,9}[-/.\s]\d{2,4})/i,
    /(?:due\s*date|due)\s*[:.-]?\s*(\d{1,2}[-/.\s]\d{1,2}[-/.\s]\d{2,4})/i
  ];
  for (const pattern of dueDatePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      data.dueDate = match[1].trim();
      data.confidence.dueDate = 0.9;
      break;
    }
  }

  // 4. Grand Total & Taxes Heuristic Extraction
  let totalCandidates: number[] = [];
  
  // Find all lines containing "total" or "payable" or "net"
  lines.forEach(line => {
    if (/(?:total|payable|net)/i.test(line)) {
      const matches = line.matchAll(/([\d,]+\.\d{2})/g);
      for (const match of matches) {
        const val = parseFloat(match[1].replace(/,/g, ''));
        if (!isNaN(val)) {
          totalCandidates.push(val);
        }
      }
    }
  });

  // Also search for specific "grand total" patterns in the whole text in case lines are split weirdly
  const grandTotalRegexes = [
    /(?:grand\s*total|total\s*amount|total\s*payable|net\s*amount|net\s*payable|total\s*value|total|g\.total)\s*[:.-]?\s*([$\u20B9\u00A3\u20AC]?\s*[\d,]+\.\d{2})/gi
  ];
  for (const regex of grandTotalRegexes) {
    let match;
    while ((match = regex.exec(text)) !== null) {
      const val = parseFloat(match[1].replace(/[$\u20B9\u00A3\u20AC\s,]/g, ''));
      if (!isNaN(val)) {
        totalCandidates.push(val);
      }
    }
  }

  // 5. Taxes (CGST & SGST separately)
  const cgstMatch = text.match(/cgst\s*(?:amt|amount)?\s*(?:rate)?\s*[:.-]?\s*([$\u20B9\u00A3\u20AC]?\s*[\d,]+\.\d{2})/i);
  if (cgstMatch) {
    data.cgst = cgstMatch[1].replace(/[$\u20B9\u00A3\u20AC\s,]/g, '').trim();
    data.confidence.cgst = 0.95;
  }
  
  const sgstMatch = text.match(/sgst\s*(?:amt|amount)?\s*(?:rate)?\s*[:.-]?\s*([$\u20B9\u00A3\u20AC]?\s*[\d,]+\.\d{2})/i);
  if (sgstMatch) {
    data.sgst = sgstMatch[1].replace(/[$\u20B9\u00A3\u20AC\s,]/g, '').trim();
    data.confidence.sgst = 0.95;
  }

  // Sum for total tax
  const cgstVal = parseFloat(data.cgst || '0');
  const sgstVal = parseFloat(data.sgst || '0');
  if (cgstVal + sgstVal > 0) {
    data.tax = (cgstVal + sgstVal).toFixed(2);
    data.confidence.tax = 0.95;
  }

  // Back to Grand Total Candidate filtering
  const taxVal = parseFloat(data.tax || '0');
  const filteredCandidates = totalCandidates.filter(val => {
    if (val === cgstVal || val === sgstVal || val === taxVal) return false;
    return true;
  });

  if (filteredCandidates.length > 0) {
    const maxTotal = Math.max(...filteredCandidates);
    data.grandTotal = maxTotal.toFixed(2);
    data.confidence.grandTotal = 0.95;
  } else if (totalCandidates.length > 0) {
    data.grandTotal = Math.max(...totalCandidates).toFixed(2);
    data.confidence.grandTotal = 0.8;
  }

  // 6. Subtotal
  const subtotalMatch = text.match(/(?:subtotal|sub-total|taxable\s*amt|taxable\s*amount)\s*[:.-]?\s*([$\u20B9\u00A3\u20AC]?\s*[\d,]+\.\d{2})/i);
  if (subtotalMatch) {
    data.subtotal = subtotalMatch[1].replace(/[$\u20B9\u00A3\u20AC\s,]/g, '').trim();
    data.confidence.subtotal = 0.9;
  } else {
    const tableTaxableMatch = text.match(/([\d,]+\.\d{2})\s+(?:18%|12%|5%|28%)/i);
    if (tableTaxableMatch) {
      data.subtotal = tableTaxableMatch[1].replace(/,/g, '');
      data.confidence.subtotal = 0.8;
    }
  }

  // 7. Vendor Name and Address
  let vendorName = '';
  let vendorAddress = '';
  
  const vendorKeywords = /\b(?:impex|hn|ltd|pvt|limited|enterprises|industries|corp|co\.|company|services|solutions|traders|trading|distributors|retail|wholesale|store|stores|market|mart)\b/i;
  const vendorNameRegex = /^([A-Za-z0-9\s"&'-]+?\b(?:impex|hn|ltd|pvt|limited|enterprises|industries|corp|co\.|company|services|solutions|traders|trading|distributors|retail|wholesale|store|stores|market|mart)\b)/i;
  
  let foundVendorLineIdx = -1;
  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const line = lines[i];
    if (vendorKeywords.test(line) && !/invoice|bill|receipt|party|buyer|customer|date|due/i.test(line)) {
      foundVendorLineIdx = i;
      break;
    }
  }
  
  if (foundVendorLineIdx !== -1) {
    const vendorLine = lines[foundVendorLineIdx];
    const match = vendorLine.match(vendorNameRegex);
    let namePart = vendorLine;
    let addrPart = '';
    
    if (match) {
      namePart = match[1].trim();
      addrPart = vendorLine.substring(match[0].length).replace(/^[\s,.:-]+/, '').trim();
    }
    
    vendorName = namePart;
    data.confidence.vendorName = 0.95;
    
    const addrLines: string[] = [];
    const genericHeaders = /^(proforma|tax|invoice|estimate|quotation|delivery challan|bill|receipt)/i;
    
    for (let i = 0; i < foundVendorLineIdx; i++) {
      if (!genericHeaders.test(lines[i]) && lines[i].length > 2) {
        addrLines.push(lines[i]);
      }
    }
    
    if (addrPart.length > 0) {
      addrLines.push(addrPart);
    }
    
    for (let j = foundVendorLineIdx + 1; j < Math.min(lines.length, foundVendorLineIdx + 7); j++) {
      if (/invoice|party|details|bill|dated|tel|email|gstin|due|buyer|customer|to:/i.test(lines[j])) {
        break;
      }
      addrLines.push(lines[j]);
    }
    
    vendorAddress = addrLines.join(', ').replace(/,\s*,/g, ',').trim();
    data.confidence.vendorAddress = 0.95;
  } else {
    const genericHeaders = /^(proforma|tax|invoice|estimate|quotation|delivery challan|bill|receipt)/i;
    let fallbackIdx = -1;
    for (let i = 0; i < Math.min(lines.length, 5); i++) {
      if (!genericHeaders.test(lines[i]) && lines[i].length > 4) {
        fallbackIdx = i;
        break;
      }
    }
    if (fallbackIdx !== -1) {
      vendorName = lines[fallbackIdx];
      data.confidence.vendorName = 0.8;
      
      const addrLines: string[] = [];
      for (let j = fallbackIdx + 1; j < Math.min(lines.length, fallbackIdx + 7); j++) {
        if (/invoice|party|details|bill|dated|tel|email|gstin/i.test(lines[j])) {
          break;
        }
        addrLines.push(lines[j]);
      }
      vendorAddress = addrLines.join(', ');
      data.confidence.vendorAddress = 0.8;
    }
  }
  
  data.vendorName = vendorName;
  data.vendorAddress = vendorAddress;

  // 8. Bill To / Party Details
  const billToIdx = lines.findIndex(l => /party\s*details|bill\s*to|buyer|customer|billed\s*to/i.test(l));
  if (billToIdx >= 0) {
    let clientNameIdx = billToIdx + 1;
    while (clientNameIdx < lines.length && (lines[clientNameIdx].length < 3 || /gstin|mobile|tel|phone/i.test(lines[clientNameIdx]))) {
      clientNameIdx++;
    }
    if (clientNameIdx < lines.length) {
      data.billToName = lines[clientNameIdx];
      data.confidence.billToName = 0.9;
      
      const billAddrLines: string[] = [];
      for (let j = clientNameIdx + 1; j < Math.min(lines.length, clientNameIdx + 8); j++) {
        if (/invoice|details|dated|po\s*no|delivery|gstin|mobile|eway/i.test(lines[j])) {
          break;
        }
        billAddrLines.push(lines[j]);
      }
      if (billAddrLines.length > 0) {
        data.billToAddress = billAddrLines.join(', ');
        data.confidence.billToAddress = 0.9;
      }
    }

    for (let j = billToIdx; j < Math.min(lines.length, billToIdx + 8); j++) {
      const gstinMatch = lines[j].match(/gstin\s*:\s*([A-Z0-9]{15})/i);
      if (gstinMatch) {
        data.billToGst = gstinMatch[1];
        data.confidence.billToGst = 0.95;
        break;
      }
    }
  }

  // 9. Payment Terms
  const termsMatch = text.match(/(?:terms|conditions|payment\s*terms)\s*[:.-]?\s*([^\n]+)/i);
  if (termsMatch) {
    data.paymentTerms = termsMatch[1].trim();
    data.confidence.paymentTerms = 0.8;
  }

  // 10. Line Items Extraction
  const lineItems: LineItem[] = [];
  lines.forEach(line => {
    // Heuristic: Check if line matches a standard line item format
    // Must contain HSN (numeric, 4-8 digits) and total decimal amount at the end
    const decimals = line.match(/(?:^|\s)([\d,]+\.\d{2})(?:\s|$)/g);
    const hasHsn = /\b\d{4,8}\b/.test(line);
    const isHeaderOrFooter = /total|subtotal|cgst|sgst|igst|tax|roundoff|bank|ifsc|signature/i.test(line);
    
    if (hasHsn && !isHeaderOrFooter && decimals && decimals.length >= 1) {
      const parts = line.split(/\s+/).filter(Boolean);
      if (parts.length >= 5) {
        const decimalVals = parts.filter(p => /^\d+(?:,\d+)*\.\d{2}$/.test(p));
        const totalVal = decimalVals[decimalVals.length - 1] || '';
        const unitPriceVal = decimalVals[decimalVals.length - 2] || decimalVals[0] || '';
        
        // Find HSN code (typically 4-8 digit integer)
        const hsnCodeMatch = line.match(/\b(\d{4,8})\b/);
        const hsnCodeVal = hsnCodeMatch ? hsnCodeMatch[1] : '';
        
        // Find quantity
        // Look for parts representing quantity (often precedes SQF, PCS, NOS, etc., or is a standalone numeric value)
        let qtyVal = '1';
        const qtyMatch = line.match(/(\d+(?:\.\d+)?)\s*(?:SQF|PCS|NOS|MTR)/i);
        if (qtyMatch) {
          qtyVal = qtyMatch[1];
        } else {
          // Fallback to integer parts before unitPriceVal
          for (let i = 0; i < parts.length; i++) {
            if (parts[i] === hsnCodeVal && i + 1 < parts.length) {
              // Usually qty is after HSN code
              if (/^\d+(?:\.\d+)?$/.test(parts[i+1]) || (i + 2 < parts.length && /^\d+(?:\.\d+)?$/.test(parts[i+2]))) {
                qtyVal = /^\d+(?:\.\d+)?$/.test(parts[i+1]) ? parts[i+1] : parts[i+2];
                break;
              }
            }
          }
        }
        
        // Extract description
        const descParts: string[] = [];
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          // Stop description before numeric details (HSN, Qty, Rate)
          if (part === hsnCodeVal) break;
          if (/^\d+(?:\.\d+)?$/.test(part) && i > 0 && i >= parts.length - 6) break;
          descParts.push(part);
        }
        
        // Clean leading Sl No
        if (descParts.length > 0 && /^\d+$/.test(descParts[0])) {
          descParts.shift();
        }
        
        const descriptionText = descParts.join(' ');
        if (descriptionText.length > 3 && totalVal) {
          lineItems.push({
            description: descriptionText,
            hsnCode: hsnCodeVal,
            quantity: qtyVal,
            unitPrice: unitPriceVal.replace(/,/g, ''),
            total: totalVal.replace(/,/g, ''),
            id: Math.random().toString(36).substr(2, 9)
          });
        }
      }
    }
  });

  data.lineItems = lineItems;
  return data;
}
