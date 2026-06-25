import { useState, useEffect } from "react";
import { useBreakpoint } from "../../../hooks/useBreakpoint";
import type { Equipo } from "../types/equipo.types";
import type { Cliente } from "../../clientes/types/cliente.types";
import { CATEGORIAS_FALLA, ESTADOS } from "../constants/equipos.constants";
import { useCatalogos } from "../../configuracion/hooks/useCatalogos";
import { useClientes } from "../../clientes/hooks/useClientes";
import SelectorCliente from "../../clientes/components/SelectorCliente";
import { FaRedo, FaPlus } from "react-icons/fa";
import AutocompleteModelo from "./AutocompleteModelo";

const hoy = () => new Date().toISOString().split("T")[0];

const ESTADO_INICIAL: Omit<Equipo, "id"> = {
  clienteId: undefined,
  clienteNombre: "",
  clienteTelefono: "",
  fechaRecepcion: hoy(),
  marca: "",
  modelo: "",
  serial: "",
  touch: false,
  especificaciones: "",
  categoria: "bateria",
  descripcion: "",
  estado: "recibido",
  fechaEnvio: "",
  tecnico: "Félix",
  observaciones: "",
};

const PROCESADORES = [
  "Intel Core i3 6ta Gen",
  "Intel Core i3 7ma Gen",
  "Intel Core i5 6ta Gen",
  "Intel Core i5 7ma Gen",
  "Intel Core i5 8va Gen",
  "Intel Core i5 10ma Gen",
  "Intel Core i7 8va Gen",
  "Intel Core i7 10ma Gen",
  "AMD Ryzen 3",
  "AMD Ryzen 5",
  "AMD Ryzen 7",
];

const RAMS = ["4 GB", "8 GB", "12 GB", "16 GB", "32 GB"];

const DISCOS = [
  "128 GB SSD",
  "256 GB SSD",
  "512 GB SSD",
  "1 TB SSD",
  "500 GB HDD",
  "1 TB HDD",
];

const PANTALLAS = ['11.6"', '13.3"', '14"', '15.6"', '17.3"'];

interface Props {
  onSubmit: (datos: Omit<Equipo, "id">) => void;
  onCancelar: () => void;
  ultimosTecnicos: string[];
}

export default function EquipoForm({
  onSubmit,
  onCancelar,
  ultimosTecnicos,
}: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 4;
  const sp = (n: number): React.CSSProperties => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errores, setErrores] = useState<Record<string, boolean>>({});
  const [clienteSeleccionado, setClienteSeleccionado] =
    useState<Cliente | null>(null);
  const { clientes } = useClientes();
  const { marcas, modelos, crearModelo } = useCatalogos();
  const [procesador, setProcesador] = useState("");
  const [ram, setRam] = useState("");
  const [disco, setDisco] = useState("");
  const [pantalla, setPantalla] = useState("");

  const set = (k: string, v: unknown) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errores[k]) setErrores((p) => ({ ...p, [k]: false }));
  };

  const handleSeleccionarCliente = (cliente: Cliente | null) => {
    setClienteSeleccionado(cliente);
    if (cliente) {
      set("clienteId", cliente.id);
      set("clienteNombre", cliente.nombre);
      set("clienteTelefono", cliente.telefono);
    } else {
      set("clienteId", undefined);
      set("clienteNombre", "");
      set("clienteTelefono", "");
    }
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!form.marca.trim()) e.marca = true;
    if (!form.modelo.trim()) e.modelo = true;
    if (!form.serial.trim()) e.serial = true;
    if (!form.descripcion.trim()) e.descripcion = true;
    if (!form.tecnico.trim()) e.tecnico = true;
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = () => {
    if (!validar()) return;

    const marcaSeleccionada = marcas.find((m) => m.nombre === form.marca);

    if (marcaSeleccionada) {
      const existeModelo = modelos.some(
        (modelo) =>
          modelo.marcaId === marcaSeleccionada.id &&
          modelo.nombre.toLowerCase() === form.modelo.toLowerCase(),
      );

      if (!existeModelo) {
        crearModelo(form.modelo.trim(), marcaSeleccionada.id);
      }
    }

    onSubmit(form);
    setClienteSeleccionado(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        enviar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [form]);

  useEffect(() => {
    const partes: string[] = [];

    if (procesador) partes.push(procesador);
    if (ram) partes.push(`${ram} RAM`);
    if (disco) partes.push(disco);
    if (pantalla) partes.push(`Pantalla ${pantalla}`);

    setForm((prev) => ({
      ...prev,
      especificaciones: partes.join(", "),
    }));
  }, [procesador, ram, disco, pantalla]);

  const tecnicos = [...new Set([...ultimosTecnicos, "Félix"])];

  const marcaSeleccionada = marcas.find((m) => m.nombre === form.marca);

  const modelosDisponibles = marcaSeleccionada
    ? modelos.filter((m) => m.marcaId === marcaSeleccionada.id)
    : [];

  const inp = (error = false) => ({
    width: "100%",
    height: "38px",
    padding: "0 12px",
    fontSize: "13px",
    border: `1.5px solid ${error ? "#fca5a5" : "#e2e8f0"}`,
    borderRadius: "8px",
    backgroundColor: error ? "#fff5f5" : "#ffffff",
    color: "#0f172a",
    outline: "none",
    boxSizing: "border-box" as const,
  });

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ padding: "20px 24px", borderBottom: "1px solid #f1f5f9" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
          Nuevo equipo
        </h2>
        <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>
          Completa los campos requeridos · Ctrl+Enter para guardar
        </p>
      </div>

      <div
        style={{
          padding: "24px",
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: "16px",
        }}
      >
        {/* ── SECCIÓN CLIENTE ── */}
        <div style={sp(4)}>
          <div
            style={{
              padding: "16px",
              borderRadius: "10px",
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <p
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#475569",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "10px",
              }}
            >
              Cliente
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                gap: "12px",
              }}
            >
              <div style={{ gridColumn: isMobile ? "span 1" : "span 2" }}>
                <SelectorCliente
                  clientes={clientes}
                  seleccionado={clienteSeleccionado}
                  onSeleccionar={handleSeleccionarCliente}
                />
              </div>
              {/* Si no hay cliente seleccionado, permitir escribir manualmente */}
              {!clienteSeleccionado && (
                <>
                  <Campo label="Nombre del cliente (manual)">
                    <input
                      type="text"
                      value={form.clienteNombre || ""}
                      onChange={(e) => set("clienteNombre", e.target.value)}
                      placeholder="O escribe el nombre directamente"
                      style={inp()}
                    />
                  </Campo>
                  <Campo label="Teléfono">
                    <input
                      type="tel"
                      value={form.clienteTelefono || ""}
                      onChange={(e) => set("clienteTelefono", e.target.value)}
                      placeholder="809-000-0000"
                      style={inp()}
                    />
                  </Campo>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── SECCIÓN EQUIPO ── */}
        <Campo label="Fecha recepción" requerido>
          <input
            type="date"
            value={form.fechaRecepcion}
            onChange={(e) => set("fechaRecepcion", e.target.value)}
            style={inp()}
          />
        </Campo>

        <Campo label="Marca" requerido error={errores.marca}>
          <select
            value={form.marca}
            onChange={(e) => {
              set("marca", e.target.value);
              set("modelo", "");
            }}
            style={{
              ...inp(errores.marca),
              cursor: "pointer",
            }}
          >
            <option value="">Seleccione una marca</option>

            {marcas.map((marca) => (
              <option key={marca.id} value={marca.nombre}>
                {marca.nombre}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="Modelo" requerido error={errores.modelo}>
          <AutocompleteModelo
            value={form.modelo}
            modelos={modelosDisponibles}
            error={errores.modelo}
            placeholder="Escriba o busque un modelo"
            onChange={(valor) => set("modelo", valor)}
          />
        </Campo>

        <Campo label="Serial" requerido error={errores.serial}>
          <input
            type="text"
            value={form.serial}
            onChange={(e) => set("serial", e.target.value.toUpperCase())}
            placeholder="8VN0ZM2"
            style={{
              ...inp(errores.serial),
              fontFamily: "monospace",
              letterSpacing: "0.5px",
            }}
          />
        </Campo>

        <Campo label="Pantalla táctil">
          <div style={{ display: "flex", gap: "8px", height: "38px" }}>
            {(["Sí", "No"] as const).map((op) => {
              const val = op === "Sí";
              const activo = form.touch === val;
              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => set("touch", val)}
                  style={{
                    flex: 1,
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 500,
                    border: `1.5px solid ${activo ? "#3b82f6" : "#e2e8f0"}`,
                    backgroundColor: activo ? "#eff6ff" : "#ffffff",
                    color: activo ? "#3b82f6" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  {op}
                </button>
              );
            })}
          </div>
        </Campo>

        <Campo label="Procesador">
          <select
            value={procesador}
            onChange={(e) => setProcesador(e.target.value)}
            style={{ ...inp(), cursor: "pointer" }}
          >
            <option value="">Seleccione</option>

            {PROCESADORES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="RAM">
          <select
            value={ram}
            onChange={(e) => setRam(e.target.value)}
            style={{ ...inp(), cursor: "pointer" }}
          >
            <option value="">Seleccione</option>

            {RAMS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="Disco">
          <select
            value={disco}
            onChange={(e) => setDisco(e.target.value)}
            style={{ ...inp(), cursor: "pointer" }}
          >
            <option value="">Seleccione</option>

            {DISCOS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="Pantalla">
          <select
            value={pantalla}
            onChange={(e) => setPantalla(e.target.value)}
            style={{ ...inp(), cursor: "pointer" }}
          >
            <option value="">Seleccione</option>

            {PANTALLAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          label="Especificaciones generadas"
          style={sp(4)}
        >
          <input
            value={form.especificaciones}
            readOnly
            style={{
              ...inp(),
              backgroundColor: "#f8fafc",
              fontWeight: 500,
              color: "#0f172a",
            }}
          />
        </Campo>

        <Campo
          label="Categoría de falla"
          requerido
          style={sp(2)}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {CATEGORIAS_FALLA.map((c) => {
              const activo = form.categoria === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => set("categoria", c.id)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: 500,
                    border: `1.5px solid ${activo ? c.color : "#e2e8f0"}`,
                    backgroundColor: activo ? c.color : "#ffffff",
                    color: activo ? "#ffffff" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </Campo>

        <Campo
          label="Descripción de falla"
          requerido
          error={errores.descripcion}
          style={sp(2)}
        >
          <input
            type="text"
            value={form.descripcion}
            onChange={(e) => set("descripcion", e.target.value)}
            placeholder="Sin WiFi, pantalla rota…"
            style={inp(errores.descripcion)}
          />
        </Campo>

        <Campo label="Estado inicial">
          <select
            value={form.estado}
            onChange={(e) => set("estado", e.target.value)}
            style={{ ...inp(), cursor: "pointer" }}
          >
            {ESTADOS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="Fecha envío taller">
          <input
            type="date"
            value={form.fechaEnvio || ""}
            onChange={(e) => set("fechaEnvio", e.target.value)}
            style={inp()}
          />
        </Campo>

        <Campo label="Técnico asignado" requerido error={errores.tecnico}>
          <input
            type="text"
            list="tecnicos-list"
            value={form.tecnico}
            onChange={(e) => set("tecnico", e.target.value)}
            style={inp(errores.tecnico)}
          />
          <datalist id="tecnicos-list">
            {tecnicos.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Campo>

        <Campo label="Observaciones" style={sp(4)}>
          <textarea
            rows={2}
            value={form.observaciones || ""}
            onChange={(e) => set("observaciones", e.target.value)}
            placeholder="Notas adicionales, accesorios entregados…"
            style={{
              ...inp(),
              height: "auto",
              padding: "10px 12px",
              resize: "none",
              lineHeight: "1.5",
            }}
          />
        </Campo>
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "16px 24px",
          borderTop: "1px solid #f1f5f9",
          backgroundColor: "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <p style={{ fontSize: "12px", color: "#ef4444", fontWeight: 500 }}>
          {Object.keys(errores).length > 0 &&
            "⚠ Completa los campos requeridos"}
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="button" onClick={onCancelar} style={btnSec}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(ESTADO_INICIAL);
              setClienteSeleccionado(null);
            }}
            style={{
              ...btnSec,
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <FaRedo size={11} /> Limpiar
          </button>
          <button type="button" onClick={enviar} style={btnPri}>
            <FaPlus size={12} /> Registrar equipo
          </button>
        </div>
      </div>
    </div>
  );
}

function Campo({
  label,
  requerido,
  error,
  children,
  style,
}: {
  label: string;
  requerido?: boolean;
  error?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div style={style}>
      <label
        style={{
          display: "block",
          fontSize: "12px",
          fontWeight: 600,
          color: "#475569",
          marginBottom: "6px",
        }}
      >
        {label} {requerido && <span style={{ color: "#ef4444" }}>*</span>}
      </label>
      {children}
      {error && (
        <p style={{ fontSize: "11px", color: "#ef4444", marginTop: "4px" }}>
          Requerido
        </p>
      )}
    </div>
  );
}

const btnSec: React.CSSProperties = {
  padding: "8px 16px",
  fontSize: "13px",
  fontWeight: 500,
  color: "#64748b",
  backgroundColor: "transparent",
  border: "1.5px solid #e2e8f0",
  borderRadius: "8px",
  cursor: "pointer",
};

const btnPri: React.CSSProperties = {
  padding: "8px 20px",
  fontSize: "13px",
  fontWeight: 600,
  color: "#ffffff",
  background: "linear-gradient(135deg, #3b82f6, #6366f1)",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "6px",
};
