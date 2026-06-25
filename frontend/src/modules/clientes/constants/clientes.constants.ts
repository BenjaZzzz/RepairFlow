export const TIPOS_CLIENTE = [
  { id: 'particular', label: 'Particular', color: '#3b82f6', bg: '#eff6ff' },
  { id: 'empresa',    label: 'Empresa',    color: '#8b5cf6', bg: '#f5f3ff' },
  { id: 'gobierno',   label: 'Gobierno',   color: '#10b981', bg: '#ecfdf5' },
] as const;

export const CIUDADES_RD = [
  'Santo Domingo', 'Santiago', 'San Pedro de Macorís', 'La Romana',
  'San Francisco de Macorís', 'Puerto Plata', 'Higüey', 'Barahona',
  'Moca', 'Bonao', 'La Vega', 'Azua', 'Cotuí', 'Nagua',
];

export const STORAGE_KEY_CLI = 'repairflow_clientes';