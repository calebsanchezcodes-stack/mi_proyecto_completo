import React, { useEffect, useState } from "react";
import api from "./lib/api"; // Asegúrate que la ruta coincida

export default function TestAPI() {
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Hacemos un GET a /api/clientes
    api.get("/api/clientes")
      .then(res => setClientes(res.data))
      .catch(err => setError(err.message));
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Test de conexión al Backend</h2>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <ul>
        {clientes.length > 0
          ? clientes.map(cliente => <li key={cliente.id}>{cliente.nombre}</li>)
          : <li>No hay clientes aún</li>}
      </ul>
    </div>
  );
}
