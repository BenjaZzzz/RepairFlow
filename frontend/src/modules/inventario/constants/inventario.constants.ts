export const CATEGORIAS_PRODUCTO = [
  { id: 'repuesto',    label: 'Repuesto',    color: '#3b82f6', bg: '#eff6ff' },
  { id: 'accesorio',   label: 'Accesorio',   color: '#8b5cf6', bg: '#f5f3ff' },
  { id: 'herramienta', label: 'Herramienta', color: '#f59e0b', bg: '#fffbeb' },
  { id: 'consumible',  label: 'Consumible',  color: '#10b981', bg: '#ecfdf5' },
  { id: 'otro',        label: 'Otro',        color: '#64748b', bg: '#f1f5f9' },
] as const;

export const STORAGE_KEY_INV = 'repairflow_inventario';
export const STORAGE_KEY_MOV = 'repairflow_movimientos';