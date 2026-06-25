export const CATEGORIAS_FALLA = [
  { id: 'bateria',        label: 'Batería',           color: '#eab308' },
  { id: 'pantalla',       label: 'Pantalla',          color: '#3b82f6' },
  { id: 'teclado',        label: 'Teclado',           color: '#8b5cf6' },
  { id: 'touchpad',       label: 'Touchpad',          color: '#ec4899' },
  { id: 'conectividad',   label: 'Conectividad',      color: '#06b6d4' },
  { id: 'audio',          label: 'Audio',             color: '#6366f1' },
  { id: 'almacenamiento', label: 'Almacenamiento',    color: '#f97316' },
  { id: 'so',             label: 'Sistema Operativo', color: '#ef4444' },
  { id: 'cargador',       label: 'Cargador',          color: '#10b981' },
  { id: 'otros',          label: 'Otros',             color: '#6b7280' },
] as const;

export const ESTADOS = [
  { id: 'recibido',   label: 'Recibido',  bg: 'bg-blue-100',    text: 'text-blue-800',    dot: 'bg-blue-500'    },
  { id: 'en_taller',  label: 'En Taller', bg: 'bg-amber-100',   text: 'text-amber-800',   dot: 'bg-amber-500'   },
  { id: 'reparado',   label: 'Reparado',  bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500' },
  { id: 'devuelto',   label: 'Devuelto',  bg: 'bg-slate-200',   text: 'text-slate-700',   dot: 'bg-slate-500'   },
] as const;

export const MARCAS_SUGERIDAS = [
  'Dell', 'Lenovo', 'HP', 'Apple', 'Acer', 'Asus',
  'Toshiba', 'Microsoft', 'Samsung', 'MSI', 'LG',
];

export const STORAGE_KEY = 'repairflow_equipos';