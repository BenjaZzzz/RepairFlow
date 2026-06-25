import { useMemo, useState } from "react";
import type { Modelo } from "../../configuracion/types/catalogo.types";

interface Props {
  value: string;
  modelos: Modelo[];
  onChange: (valor: string) => void;
  placeholder?: string;
  error?: boolean;
}

export default function AutocompleteModelo({
  value,
  modelos,
  onChange,
  placeholder = "Buscar modelo...",
  error = false,
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const sugerencias = useMemo(() => {
    if (!value.trim()) {
      return modelos.slice(0, 8);
    }

    return modelos.filter((modelo) =>
      modelo.nombre
        .toLowerCase()
        .includes(value.toLowerCase())
    );
  }, [value, modelos]);

  const existeExactamente = modelos.some(
    (modelo) =>
      modelo.nombre.trim().toLowerCase() ===
      value.trim().toLowerCase()
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
      }}
    >
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => setAbierto(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setAbierto(true);
        }}
        style={{
          width: "100%",
          height: "38px",
          padding: "0 12px",
          fontSize: "13px",
          border: `1.5px solid ${
            error ? "#fca5a5" : "#e2e8f0"
          }`,
          borderRadius: "8px",
          backgroundColor: error
            ? "#fff5f5"
            : "#ffffff",
          color: "#0f172a",
          outline: "none",
          boxSizing: "border-box",
        }}
      />

      {abierto && (
        <div
          style={{
            position: "absolute",
            top: "42px",
            left: 0,
            right: 0,
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            zIndex: 100,
            overflow: "hidden",
            maxHeight: "240px",
            overflowY: "auto",
          }}
        >
          {sugerencias.map((modelo) => (
            <button
              key={modelo.id}
              type="button"
              onMouseDown={() => {
                onChange(modelo.nombre);
                setAbierto(false);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "10px 12px",
                border: "none",
                backgroundColor: "#ffffff",
                cursor: "pointer",
                fontSize: "13px",
                color: "#0f172a",
                borderBottom: "1px solid #f8fafc",
              }}
            >
              {modelo.nombre}
            </button>
          ))}

          {value.trim() &&
            !existeExactamente &&
            sugerencias.length === 0 && (
              <div
                style={{
                  padding: "10px 12px",
                  fontSize: "13px",
                  color: "#16a34a",
                  backgroundColor: "#f0fdf4",
                  borderTop: "1px solid #dcfce7",
                }}
              >
                ➕ Se agregará "{value}" al guardar
              </div>
            )}
        </div>
      )}

      {abierto && (
        <div
          onClick={() => setAbierto(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99,
          }}
        />
      )}
    </div>
  );
}