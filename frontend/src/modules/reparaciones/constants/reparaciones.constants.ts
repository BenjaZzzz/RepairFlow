export const ESTADOS_REPARACION = [
  { id: 'pendiente',          label: 'Pendiente',           color: '#94a3b8', bg: '#f1f5f9' },
  { id: 'diagnostico',        label: 'Diagnóstico',         color: '#3b82f6', bg: '#eff6ff' },
  { id: 'en_reparacion',      label: 'En Reparación',       color: '#f59e0b', bg: '#fffbeb' },
  { id: 'esperando_repuesto', label: 'Esp. Repuesto',       color: '#ec4899', bg: '#fdf2f8' },
  { id: 'finalizada',         label: 'Finalizada',          color: '#10b981', bg: '#ecfdf5' },
  { id: 'cancelada',          label: 'Cancelada',           color: '#ef4444', bg: '#fef2f2' },
] as const;

export const PRIORIDADES = [
  { id: 'baja',    label: 'Baja',    color: '#10b981' },
  { id: 'media',   label: 'Media',   color: '#f59e0b' },
  { id: 'alta',    label: 'Alta',    color: '#ef4444' },
  { id: 'urgente', label: 'Urgente', color: '#7c3aed' },
] as const;

export const STORAGE_KEY_REP = 'repairflow_reparaciones';