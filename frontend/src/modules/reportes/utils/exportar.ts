import * as XLSX from 'xlsx';

export const exportarExcel = (
  sheets: { nombre: string; datos: Record<string, unknown>[] }[],
  nombreArchivo: string
) => {
  const wb = XLSX.utils.book_new();

  sheets.forEach(({ nombre, datos }) => {
    if (datos.length === 0) return;
    const ws = XLSX.utils.json_to_sheet(datos);

    // Auto ancho de columnas
    const cols = Object.keys(datos[0]).map((k) => ({
      wch: Math.max(k.length, ...datos.map((r) => String(r[k] ?? '').length)) + 2,
    }));
    ws['!cols'] = cols;

    XLSX.utils.book_append_sheet(wb, ws, nombre);
  });

  const fecha = new Date().toISOString().split('T')[0].replace(/-/g, '');
  XLSX.writeFile(wb, `${nombreArchivo}_${fecha}.xlsx`);
};