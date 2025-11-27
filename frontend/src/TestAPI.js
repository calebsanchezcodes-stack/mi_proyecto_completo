import React, { useEffect, useState } from "react";
import api from "./api"; // 🔹 corregido (ya no "./lib/api")

function TestAPI() {
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    api.get("/api/clientes")
      .then(res => setClientes(res.data))
      .catch(err => console.error("❌ Error:", err));
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Clientes</h1>
      <ul>
        {clientes.map(c => (
          <li key={c.id}>{c.nombre} - {c.vehiculo}</li>
        ))}
      </ul>
    </div>
  );
}

export default TestAPI;
