import api from '../../../services/api';

export const reportesService = {
  async resumenGeneral() {
    const response = await api.get('/reportes/resumen');
    return response.data;
  },

  async reporteEquipos() {
    const response = await api.get('/reportes/equipos');
    return response.data;
  },

  async reporteReparaciones() {
    const response = await api.get('/reportes/reparaciones');
    return response.data;
  },

  async reporteInventario() {
    const response = await api.get('/reportes/inventario');
    return response.data;
  },

  async reporteClientes() {
    const response = await api.get('/reportes/clientes');
    return response.data;
  },

  async reporteFacturacion() {
    const response = await api.get('/reportes/facturacion');
    return response.data;
  },
};