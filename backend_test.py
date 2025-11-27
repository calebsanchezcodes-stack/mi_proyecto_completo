from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware
import os
from pathlib import Path
from dotenv import load_dotenv
import uvicorn
from enum import Enum
from typing import List

# -------------------------
# Load environment variables
# -------------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# -------------------------
# FastAPI app
# -------------------------
app = FastAPI(title="ED&M Taller Management System")

# -------------------------
# Router
# -------------------------
api_router = APIRouter(prefix="/api")

# -------------------------
# Enums
# -------------------------
class ServiceStatus(str, Enum):
    PENDIENTE = "pendiente"
    EN_PROCESO = "en_proceso"
    COMPLETADO = "completado"
    ENTREGADO = "entregado"

# -------------------------
# Data de ejemplo
# -------------------------
clientes_example = [
    {"id": 1, "nombre": "Juan Perez", "telefono": "555-1234", "email": "juan@example.com"},
    {"id": 2, "nombre": "Maria Lopez", "telefono": "555-5678", "email": "maria@example.com"},
]

vehiculos_example = [
    {"id": 1, "modelo": "Toyota Corolla", "anio": 2020, "placa": "ABC123", "propietario": "Juan Perez"},
    {"id": 2, "modelo": "Honda Civic", "anio": 2019, "placa": "XYZ789", "propietario": "Maria Lopez"},
]

ordenes_example = [
    {"id": 1, "cliente": "Juan Perez", "vehiculo": "Toyota Corolla", "estado": ServiceStatus.PENDIENTE},
    {"id": 2, "cliente": "Maria Lopez", "vehiculo": "Honda Civic", "estado": ServiceStatus.EN_PROCESO},
]

# -------------------------
# Endpoints de ejemplo
# -------------------------
@api_router.get("/clientes")
async def obtener_clientes():
    return clientes_example

@api_router.get("/vehiculos")
async def obtener_vehiculos():
    return vehiculos_example

@api_router.get("/ordenes")
async def obtener_ordenes():
    return ordenes_example

# Health check
@app.get("/")
async def root():
    return {"message": "ED&M Backend está corriendo!", "status": "OK"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite todos los frontends
    allow_methods=["*"],
    allow_headers=["*"],
)

# Run with uvicorn in Render
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("server:app", host="0.0.0.0", port=port, log_level="info")
