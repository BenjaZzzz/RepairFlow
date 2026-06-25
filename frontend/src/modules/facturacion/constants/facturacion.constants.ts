export const ESTADOS_FACTURA = [
  { id: 'borrador',   label: 'Borrador',   color: '#64748b', bg: '#f1f5f9' },
  { id: 'emitida',    label: 'Emitida',    color: '#3b82f6', bg: '#eff6ff' },
  { id: 'pagada',     label: 'Pagada',     color: '#10b981', bg: '#ecfdf5' },
  { id: 'cancelada',  label: 'Cancelada',  color: '#ef4444', bg: '#fef2f2' },
] as const;

export const METODOS_PAGO = [
  { id: 'efectivo',      label: 'Efectivo' },
  { id: 'tarjeta',       label: 'Tarjeta' },
  { id: 'transferencia', label: 'Transferencia' },
  { id: 'cheque',        label: 'Cheque' },
] as const;

export const ITBIS_RATE = 0.18; // 18% República Dominicana
export const STORAGE_KEY_FAC = 'repairflow_facturas';