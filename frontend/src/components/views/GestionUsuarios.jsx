import { useState, useEffect } from "react";
import toast from 'react-hot-toast';
   import { apiFetch } from "../../services/apiFetch";

export default function GestionUsuarios({ apiBase }) {
  const [usuarios, setUsuarios] = useState([]);

  const guardarPreguntaSecreta = (idUsuario) => {
    const pregunta = document.getElementById(`pregunta-${idUsuario}`).value.trim();
    const respuesta = document.getElementById(`respuesta-${idUsuario}`).value.trim();
    if (!pregunta || !respuesta) {
      toast.error("Escribe la pregunta y la respuesta secreta");
      return;
    }
    apiFetch(`${apiBase}/api/usuarios/${idUsuario}/pregunta-secreta`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preguntaSecreta: pregunta, respuestaSecreta: respuesta }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al guardar");
        toast.success("Pregunta secreta configurada");
        document.getElementById(`pregunta-${idUsuario}`).value = "";
        document.getElementById(`respuesta-${idUsuario}`).value = "";
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error al configurar la pregunta secreta");
      });
  };

  useEffect(() => {
    apiFetch(`${apiBase}/api/usuarios`)
      .then((res) => res.json())
      .then((data) => setUsuarios(data))
      .catch((err) => console.error("Error al cargar usuarios", err));
  }, [apiBase]);

  return (
    <div
      style={{
        background: "var(--terciario)",
        padding: "20px",
        borderRadius: "8px",
        marginTop: "20px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid var(--borde)",
      }}
    >
      <h3 style={{ color: "var(--primario)", marginTop: 0 }}>
        🔑 Gestión y Seguridad de Accesos
      </h3>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "13px",
          textAlign: "left",
        }}
      >
        <thead>
          <tr
            style={{
              background: "var(--fondo)",
              color: "var(--primario)",
              borderBottom: "2px solid var(--borde)",
            }}
          >
            <th style={{ padding: "12px" }}>Usuario / Estación</th>
            <th style={{ padding: "12px" }}>Rol Asignado</th>
            <th style={{ padding: "12px" }}>Nueva Contraseña</th>
            <th style={{ padding: "12px" }}>Pregunta secreta (recuperación)</th>
            <th style={{ padding: "12px" }}>Acción</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(usuarios) &&
            usuarios.map((u, index) => (
              <tr
                key={u.idUsuario || index}
                style={{ borderBottom: "1px solid #eee" }}
              >
                <td style={{ padding: "12px", fontWeight: "bold" }}>
                  {u.username}
                </td>
                <td style={{ padding: "12px" }}>
                  <span
                    style={{
                      background: "var(--fondo)",
                      padding: "3px 8px",
                      borderRadius: "4px",
                      color: "var(--primario)",
                      fontWeight: "bold",
                    }}
                  >
                    {u.rol}
                  </span>
                </td>
                <td style={{ padding: "12px" }}>
                  <input
                    type="password"
                    placeholder="Escribe nueva clave"
                    id={`pass-${u.idUsuario}`}
                    style={{
                      padding: "6px",
                      borderRadius: "4px",
                      border: "1px solid #ccc",
                      fontSize: "12px",
                    }}
                  />
                </td>
                <td style={{ padding: "12px" }}>
                  {/* Solo el admin necesita recuperación propia: cualquier otro rol
                      lo resetea el admin desde la columna "Nueva Contraseña" de al lado. */}
                  {u.rol === "ADMIN" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "180px" }}>
                      <input
                        type="text"
                        placeholder="Pregunta secreta"
                        id={`pregunta-${u.idUsuario}`}
                        style={{ padding: "6px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "12px" }}
                      />
                      <input
                        type="text"
                        placeholder="Respuesta"
                        id={`respuesta-${u.idUsuario}`}
                        style={{ padding: "6px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "12px" }}
                      />
                      <button
                        onClick={() => guardarPreguntaSecreta(u.idUsuario)}
                        style={{ background: "#e5e7eb", color: "#374151", border: "none", padding: "5px 8px", borderRadius: "4px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}
                      >
                        Guardar pregunta
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: "12px", color: "#9ca3af", fontStyle: "italic" }}>No aplica</span>
                  )}
                </td>
                <td style={{ padding: "12px" }}>
                  <button
                    onClick={() => {
                      const nuevaPass = document.getElementById(
                        `pass-${u.idUsuario}`,
                      ).value;
                      if (!nuevaPass) {
                        toast.error("Por favor escribe una contraseña válida");
                        return;
                      }
                      apiFetch(
                        `${apiBase}/api/usuarios/${u.idUsuario}/password`,
                        {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ password: nuevaPass }),
                        },
                      )
                        .then((res) => {
                          if (!res.ok)
                            throw new Error("Error al actualizar");
                          toast.success("¡Contraseña actualizada con éxito!");
                          document.getElementById(
                            `pass-${u.idUsuario}`,
                          ).value = "";
                        })
                        .catch((err) => {
                          console.error(err);
                          toast.error("Error al actualizar la contraseña");
                        });
                    }}
                    style={{
                      background: "#0033cc",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  >
                    Actualizar Clave
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}