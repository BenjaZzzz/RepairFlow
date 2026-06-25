import { useState } from 'react';
import type { Tecnico, Empresa } from '../types/configuracion.types';
import { STORAGE_KEY_TECNICOS, STORAGE_KEY_CONFIG, EMPRESA_DEFAULT } from '../constants/configuracion.constants';

const cargarTecnicos = (): Tecnico[] => {
  const data = localStorage.getItem(STORAGE_KEY_TECNICOS);
  if (data) return JSON.parse(data);
  // Técnico por defecto
  return [{ id: 1, nombre: 'Félix', telefono: '', correo: '', especialidad: 'Reparación general', activo: true, fechaIngreso: new Date().toISOString().split('T')[0] }];
};

const cargarEmpresa = (): Empresa => {
  const data = localStorage.getItem(STORAGE_KEY_CONFIG);
  return data ? JSON.parse(data) : EMPRESA_DEFAULT;
};

export function useConfiguracion() {
  const [tecnicos, setTecnicos] = useState<Tecnico[]>(cargarTecnicos());
  const [empresa, setEmpresa]   = useState<Empresa>(cargarEmpresa());

  const guardarEmpresa = (datos: Empresa) => {
    setEmpresa(datos);
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(datos));
  };

  const crearTecnico = (datos: Omit<Tecnico, 'id'>) => {
    const nuevoId = tecnicos.length > 0 ? Math.max(...tecnicos.map((t) => t.id)) + 1 : 1;
    const nuevo: Tecnico = { ...datos, id: nuevoId };
    const actualizado = [...tecnicos, nuevo];
    setTecnicos(actualizado);
    localStorage.setItem(STORAGE_KEY_TECNICOS, JSON.stringify(actualizado));
    return nuevo;
  };

  const actualizarTecnico = (id: number, datos: Partial<Tecnico>) => {
    const actualizado = tecnicos.map((t) => t.id === id ? { ...t, ...datos } : t);
    setTecnicos(actualizado);
    localStorage.setItem(STORAGE_KEY_TECNICOS, JSON.stringify(actualizado));
  };

  const toggleTecnico = (id: number) => {
    const t = tecnicos.find((t) => t.id === id);
    if (t) actualizarTecnico(id, { activo: !t.activo });
  };

  const borrarTecnico = (id: number) => {
    const actualizado = tecnicos.filter((t) => t.id !== id);
    setTecnicos(actualizado);
    localStorage.setItem(STORAGE_KEY_TECNICOS, JSON.stringify(actualizado));
  };

  return { tecnicos, empresa, guardarEmpresa, crearTecnico, actualizarTecnico, toggleTecnico, borrarTecnico };
}