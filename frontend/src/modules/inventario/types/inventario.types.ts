export type CategoriaProducto =
  | 'repuesto'
  | 'accesorio'
  | 'herramienta'
  | 'consumible'
  | 'otro';

export type TipoMovimiento = 'entrada' | 'salida' | 'ajuste';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: CategoriaProducto;
  descripcion?: string;
  marca?: string;
  modelo?: string;
  stock: number;
  stockMinimo: number;
  precioCompra: number;
  precioVenta: number;
  ubicacion?: string;
  activo: boolean;
  fechaRegistro: string;
}

export interface Movimiento {
  id: number;
  productoId: number;
  productoNombre: string;
  tipo: TipoMovimiento;
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  motivo?: string;
  fecha: string;
}