import { useState, useRef, useEffect } from "react";
import type { Reparacion } from "../types/reparacion.types";
import {
  ESTADOS_REPARACION,
  PRIORIDADES,
} from "../constants/reparaciones.constants";
import {
  FaSearch,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes,
  FaChevronDown,
  FaInbox,
} from "react-icons/fa";

interface Props {
  reparaciones: Reparacion[];
  onActualizar: (id: number, datos: Partial<Reparacion>) => void;
  onBorrar: (id: number) => void;
}

const fmt = (iso?: string) => {
  if (!iso) return "—";
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
};

const estMeta = (id: string) =>
  ESTADOS_REPARACION.find((e) => e.id === id) ?? ESTADOS_REPARACION[0];

const priMeta = (id: string) =>
  PRIORIDADES.find((p) => p.id === id) ?? PRIORIDADES[1];

export default function ReparacionTable({
  reparaciones,
  onActualizar,
  onBorrar,
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltro] = useState("todos");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [borrarId, setBorrarId] = useState<number | null>(null);

  const filtradas = reparaciones.filter((r) => {
    if (filtroEstado !== "todos" && r.estado !== filtroEstado) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [
        r.equipoDescripcion,
        r.clienteNombre,
        r.tecnico,
        r.falla,
        String(r.id),
      ].some((v) => (v || "").toLowerCase().includes(q));
    }
    return true;
  });

  const sel = {
    height: "36px",
    padding: "0 10px",
    fontSize: "13px",
    border: "1.5px solid #e2e8f0",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
    color: "#475569",
    cursor: "pointer",
    outline: "none",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* Filtros */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          padding: "12px 16px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <FaSearch
            size={12}
            color="#94a3b8"
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por equipo, cliente, técnico…"
            style={{
              width: "100%",
              height: "36px",
              paddingLeft: "34px",
              paddingRight: "12px",
              fontSize: "13px",
              border: "1.5px solid #e2e8f0",
              borderRadius: "8px",
              backgroundColor: "#f8fafc",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltro(e.target.value)}
          style={sel}
        >
          <option value="todos">Todos los estados</option>
          {ESTADOS_REPARACION.map((e) => (
            <option key={e.id} value={e.id}>
              {e.label}
            </option>
          ))}
        </select>
        {(busqueda || filtroEstado !== "todos") && (
          <button
            onClick={() => {
              setBusqueda("");
              setFiltro("todos");
            }}
            style={{ ...sel, color: "#64748b", border: "1.5px solid #e2e8f0" }}
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Contador */}
      <div style={{ fontSize: "13px", color: "#94a3b8", paddingLeft: "4px" }}>
        <strong style={{ color: "#0f172a" }}>{filtradas.length}</strong> de{" "}
        {reparaciones.length} reparaciones
      </div>

      {/* Tabla o vacío */}
      {filtradas.length === 0 ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "64px",
            textAlign: "center",
          }}
        >
          <FaInbox
            size={32}
            color="#cbd5e1"
            style={{ margin: "0 auto 12px" }}
          />
          <p style={{ color: "#94a3b8", fontSize: "14px" }}>
            {reparaciones.length === 0
              ? "No hay reparaciones registradas"
              : "Ninguna coincide con los filtros"}
          </p>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  {[
                    "#",
                    "Equipo / Cliente",
                    "Falla",
                    "Técnico",
                    "Prioridad",
                    "Estado",
                    "Ingreso",
                    "Entrega",
                    "Costo",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#64748b",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtradas.map((r, i) => (
                  <FilaReparacion
                    key={r.id}
                    reparacion={r}
                    zebra={i % 2 === 1}
                    editando={editandoId === r.id}
                    onEditar={() => setEditandoId(r.id)}
                    onGuardar={(d) => {
                      onActualizar(r.id, d);
                      setEditandoId(null);
                    }}
                    onCancelar={() => setEditandoId(null)}
                    onBorrar={() => setBorrarId(r.id)}
                    onCambiarEstado={(est) =>
                      onActualizar(r.id, {
                        estado: est as Reparacion["estado"],
                      })
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal borrar */}
      {borrarId !== null && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            backgroundColor: "rgba(15,23,42,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
          onClick={() => setBorrarId(null)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "28px",
              maxWidth: "380px",
              width: "100%",
              boxShadow: "0 25px 50px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                backgroundColor: "#fef2f2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "16px",
              }}
            >
              <FaTrash size={16} color="#ef4444" />
            </div>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#0f172a",
                marginBottom: "6px",
              }}
            >
              Eliminar reparación #{borrarId}
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#64748b",
                marginBottom: "24px",
              }}
            >
              Esta acción es permanente y no se puede deshacer.
            </p>
            <div
              style={{
                display: "flex",
                gap: "8px",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={() => setBorrarId(null)}
                style={{
                  padding: "8px 18px",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#64748b",
                  backgroundColor: "#f1f5f9",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onBorrar(borrarId);
                  setBorrarId(null);
                }}
                style={{
                  padding: "8px 18px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#ffffff",
                  backgroundColor: "#ef4444",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Fila ─────────────────────────────────────────────

interface FilaProps {
  reparacion: Reparacion;
  zebra: boolean;
  editando: boolean;
  onEditar: () => void;
  onGuardar: (d: Partial<Reparacion>) => void;
  onCancelar: () => void;
  onBorrar: () => void;
  onCambiarEstado: (e: string) => void;
}

function FilaReparacion({
  reparacion: r,
  zebra,
  editando,
  onEditar,
  onGuardar,
  onCancelar,
  onBorrar,
  onCambiarEstado,
}: FilaProps) {
  const [edit, setEdit] = useState(r);
  useEffect(() => {
    setEdit(r);
  }, [r, editando]);

  const cell = {
    padding: "12px 14px",
    borderBottom: "1px solid #f1f5f9",
    verticalAlign: "middle" as const,
  };
  const pri = priMeta(r.prioridad);

  if (editando) {
    const miniInp = {
      width: "100%",
      height: "30px",
      padding: "0 8px",
      fontSize: "12px",
      border: "1.5px solid #e2e8f0",
      borderRadius: "6px",
      backgroundColor: "#ffffff",
      outline: "none",
      boxSizing: "border-box" as const,
    };
    return (
      <tr
        style={{
          backgroundColor: "#fffbeb",
          borderBottom: "1px solid #fde68a",
        }}
      >
        <td style={{ padding: "8px 14px" }}>
          <span
            style={{
              fontSize: "11px",
              color: "#94a3b8",
              fontFamily: "monospace",
            }}
          >
            #{r.id}
          </span>
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            value={edit.equipoDescripcion}
            onChange={(e) =>
              setEdit({ ...edit, equipoDescripcion: e.target.value })
            }
            style={{ ...miniInp, marginBottom: "4px" }}
            placeholder="Equipo"
          />
          <input
            value={edit.clienteNombre}
            onChange={(e) =>
              setEdit({ ...edit, clienteNombre: e.target.value })
            }
            style={miniInp}
            placeholder="Cliente"
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            value={edit.falla}
            onChange={(e) => setEdit({ ...edit, falla: e.target.value })}
            style={miniInp}
            placeholder="Falla"
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            value={edit.tecnico}
            onChange={(e) => setEdit({ ...edit, tecnico: e.target.value })}
            style={miniInp}
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <select
            value={edit.prioridad}
            onChange={(e) =>
              setEdit({
                ...edit,
                prioridad: e.target.value as Reparacion["prioridad"],
              })
            }
            style={{ ...miniInp, cursor: "pointer" }}
          >
            {PRIORIDADES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </td>
        <td style={{ padding: "8px 14px" }}>
          <select
            value={edit.estado}
            onChange={(e) =>
              setEdit({
                ...edit,
                estado: e.target.value as Reparacion["estado"],
              })
            }
            style={{ ...miniInp, cursor: "pointer" }}
          >
            {ESTADOS_REPARACION.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            type="date"
            value={edit.fechaIngreso}
            onChange={(e) => setEdit({ ...edit, fechaIngreso: e.target.value })}
            style={miniInp}
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            type="date"
            value={edit.fechaEntregaEstimada || ""}
            onChange={(e) =>
              setEdit({ ...edit, fechaEntregaEstimada: e.target.value })
            }
            style={miniInp}
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <input
            type="number"
            value={edit.costo ?? ""}
            onChange={(e) =>
              setEdit({
                ...edit,
                costo: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            style={miniInp}
            placeholder="0"
          />
        </td>
        <td style={{ padding: "8px 14px" }}>
          <div
            style={{ display: "flex", gap: "4px", justifyContent: "flex-end" }}
          >
            <button
              onClick={() => onGuardar(edit)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#dcfce7",
                color: "#16a34a",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FaCheck size={11} />
            </button>
            <button
              onClick={onCancelar}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#f1f5f9",
                color: "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FaTimes size={11} />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr
      style={{ backgroundColor: zebra ? "#fafafa" : "#ffffff" }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f9ff")}
      onMouseLeave={(e) =>
        (e.currentTarget.style.backgroundColor = zebra ? "#fafafa" : "#ffffff")
      }
    >
      <td style={cell}>
        <span
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            fontFamily: "monospace",
            fontWeight: 600,
          }}
        >
          #{r.id}
        </span>
      </td>
      <td style={cell}>
        <div style={{ fontWeight: 600, color: "#0f172a", fontSize: "13px" }}>
          {r.equipoDescripcion}
        </div>
        <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
          {r.clienteNombre}
        </div>
        {r.clienteTelefono && (
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            {r.clienteTelefono}
          </div>
        )}
      </td>
      <td style={{ ...cell, maxWidth: "180px" }}>
        <div
          style={{
            fontSize: "12px",
            color: "#475569",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {r.falla}
        </div>
        {r.diagnostico && (
          <div
            style={{
              fontSize: "11px",
              color: "#94a3b8",
              marginTop: "2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {r.diagnostico}
          </div>
        )}
      </td>
      <td style={cell}>
        <span style={{ fontSize: "12px", color: "#475569" }}>{r.tecnico}</span>
      </td>
      <td style={cell}>
        <span
          style={{
            display: "inline-block",
            padding: "3px 10px",
            borderRadius: "20px",
            fontSize: "11px",
            fontWeight: 700,
            color: "#ffffff",
            backgroundColor: pri.color,
          }}
        >
          {pri.label}
        </span>
      </td>
      <td style={cell}>
        <SelectorEstado actual={r.estado} onCambiar={onCambiarEstado} />
      </td>
      <td style={{ ...cell, whiteSpace: "nowrap" as const }}>
        <span style={{ fontSize: "12px", color: "#475569" }}>
          {fmt(r.fechaIngreso)}
        </span>
      </td>
      <td style={{ ...cell, whiteSpace: "nowrap" as const }}>
        <span
          style={{
            fontSize: "12px",
            color: r.fechaEntregaEstimada ? "#475569" : "#cbd5e1",
          }}
        >
          {fmt(r.fechaEntregaEstimada)}
        </span>
      </td>
      <td style={cell}>
        {r.costo !== undefined ? (
          <span style={{ fontSize: "12px", fontWeight: 600, color: "#0f172a" }}>
            RD$
            {r.costo != null
              ? Number(r.costo).toLocaleString("es-DO", {
                  minimumFractionDigits: 2,
                })
              : "—"}
          </span>
        ) : (
          <span style={{ fontSize: "12px", color: "#cbd5e1" }}>—</span>
        )}
      </td>
      <td style={cell}>
        <div
          style={{ display: "flex", gap: "4px", justifyContent: "flex-end" }}
        >
          <button
            onClick={onEditar}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              color: "#64748b",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FaEdit size={12} />
          </button>
          <button
            onClick={onBorrar}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "6px",
              border: "1px solid #fee2e2",
              backgroundColor: "#fff5f5",
              color: "#ef4444",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FaTrash size={11} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Selector estado ──────────────────────────────────

function SelectorEstado({
  actual,
  onCambiar,
}: {
  actual: string;
  onCambiar: (e: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const est = estMeta(actual);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setAbierto(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setAbierto(!abierto)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "4px 10px",
          borderRadius: "20px",
          fontSize: "11px",
          fontWeight: 600,
          backgroundColor: est.bg,
          color: est.color,
          border: "none",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: est.color,
            flexShrink: 0,
          }}
        />
        {est.label}
        <FaChevronDown size={8} />
      </button>
      {abierto && (
        <div
          style={{
            position: "absolute",
            zIndex: 30,
            top: "calc(100% + 4px)",
            left: 0,
            backgroundColor: "#ffffff",
            borderRadius: "10px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
            border: "1px solid #e2e8f0",
            minWidth: "160px",
            overflow: "hidden",
          }}
        >
          {ESTADOS_REPARACION.map((e) => (
            <button
              key={e.id}
              onClick={() => {
                onCambiar(e.id);
                setAbierto(false);
              }}
              style={{
                width: "100%",
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: 500,
                textAlign: "left",
                border: "none",
                backgroundColor: "transparent",
                color: "#475569",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
              onMouseEnter={(ev) =>
                (ev.currentTarget.style.backgroundColor = "#f8fafc")
              }
              onMouseLeave={(ev) =>
                (ev.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  backgroundColor: e.color,
                  flexShrink: 0,
                }}
              />
              {e.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
