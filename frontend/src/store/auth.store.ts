import { create } from 'zustand';

export type Rol = 'ADMIN' | 'TECNICO' | 'RECEPCION';

export interface UsuarioAuth {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

interface AuthState {
  token: string | null;
  usuario: UsuarioAuth | null;
  setAuth: (token: string, usuario: UsuarioAuth) => void;
  setUsuario: (usuario: UsuarioAuth) => void;
  logout: () => void;
}

function getStoredUsuario(): UsuarioAuth | null {
  try {
    return JSON.parse(localStorage.getItem('usuario') ?? 'null');
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  usuario: getStoredUsuario(),

  setAuth: (token, usuario) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    set({ token, usuario });
  },

  setUsuario: (usuario) => {
    localStorage.setItem('usuario', JSON.stringify(usuario));
    set({ usuario });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    set({ token: null, usuario: null });
  },
}));
