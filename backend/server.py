from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="ED&M Taller Management System")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enum definitions
class UserRole(str, Enum):
    ADMIN = "admin"
    MECANICO = "mecanico"
    RECEPCIONISTA = "recepcionista"

class ServiceStatus(str, Enum):
    PENDIENTE = "pendiente"
    EN_PROCESO = "en_proceso"
    COMPLETADO = "completado"
    ENTREGADO = "entregado"

# Pydantic Models
class Cliente(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    telefono: str
    email: Optional[EmailStr] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ClienteCreate(BaseModel):
    nombre: str
    telefono: str
    email: Optional[EmailStr] = None

class Vehiculo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    cliente_id: str
    marca: str
    modelo: str
    color: str
    año: Optional[int] = None
    placas: str
    numero_serie: Optional[str] = None
    kilometraje: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VehiculoCreate(BaseModel):
    cliente_id: str
    marca: str
    modelo: str
    color: str
    año: Optional[int] = None
    placas: str
    numero_serie: Optional[str] = None
    kilometraje: int = 0

class InventarioItem(BaseModel):
    gato: bool = False
    herramientas: bool = False
    triangulos: bool = False
    tapetes: bool = False
    llanta_refaccion: bool = False
    extintor: bool = False
    antena: bool = False
    emblemas: bool = False
    tapones_rueda: bool = False
    cables: bool = False
    estereo: bool = False
    encendedor: bool = False

class DañosVehiculo(BaseModel):
    lado_derecho: List[str] = []
    frente: List[str] = []
    detras: List[str] = []
    lado_izquierdo: List[str] = []

class OrdenServicio(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    numero_folio: str = Field(default_factory=lambda: f"OS-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8]}")
    cliente_id: str
    vehiculo_id: str
    ingreso: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    salida: Optional[datetime] = None
    ingreso_grua: bool = False
    trabajo_realizar: str
    observaciones: Optional[str] = None
    inventario: InventarioItem = Field(default_factory=InventarioItem)
    danos_vehiculo: DañosVehiculo = Field(default_factory=DañosVehiculo)
    nivel_combustible: str = "1/2"  # E, 1/4, 1/2, 3/4, F
    status: ServiceStatus = ServiceStatus.PENDIENTE
    mecanico_asignado: Optional[str] = None
    costo_estimado: Optional[float] = None
    costo_final: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrdenServicioCreate(BaseModel):
    cliente_id: str
    vehiculo_id: str
    ingreso_grua: bool = False
    trabajo_realizar: str
    observaciones: Optional[str] = None
    inventario: Optional[InventarioItem] = None
    danos_vehiculo: Optional[DañosVehiculo] = None
    nivel_combustible: str = "1/2"
    mecanico_asignado: Optional[str] = None
    costo_estimado: Optional[float] = None

class Usuario(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    email: EmailStr
    role: UserRole
    activo: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UsuarioCreate(BaseModel):
    nombre: str
    email: EmailStr
    role: UserRole

# Helper functions
def prepare_for_mongo(data):
    """Prepare data for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, dict):
                data[key] = prepare_for_mongo(value)
    return data

def parse_from_mongo(item):
    """Parse data from MongoDB"""
    if isinstance(item, dict):
        for key, value in item.items():
            if key.endswith('_at') and isinstance(value, str):
                try:
                    item[key] = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except:
                    pass
            elif isinstance(value, dict):
                item[key] = parse_from_mongo(value)
    return item

# Routes

# Health check
@api_router.get("/")
async def root():
    return {"message": "ED&M Taller Management System API", "version": "1.0.0"}

# Clientes endpoints
@api_router.post("/clientes", response_model=Cliente)
async def crear_cliente(cliente: ClienteCreate):
    cliente_dict = cliente.dict()
    cliente_obj = Cliente(**cliente_dict)
    cliente_data = prepare_for_mongo(cliente_obj.dict())
    await db.clientes.insert_one(cliente_data)
    return cliente_obj

@api_router.get("/clientes", response_model=List[Cliente])
async def obtener_clientes():
    clientes = await db.clientes.find().to_list(1000)
    return [Cliente(**parse_from_mongo(cliente)) for cliente in clientes]

@api_router.get("/clientes/{cliente_id}", response_model=Cliente)
async def obtener_cliente(cliente_id: str):
    cliente = await db.clientes.find_one({"id": cliente_id})
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return Cliente(**parse_from_mongo(cliente))

@api_router.put("/clientes/{cliente_id}", response_model=Cliente)
async def actualizar_cliente(cliente_id: str, cliente_update: ClienteCreate):
    cliente_dict = cliente_update.dict()
    cliente_dict["updated_at"] = datetime.now(timezone.utc)
    cliente_data = prepare_for_mongo(cliente_dict)
    
    result = await db.clientes.update_one(
        {"id": cliente_id}, 
        {"$set": cliente_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    updated_cliente = await db.clientes.find_one({"id": cliente_id})
    return Cliente(**parse_from_mongo(updated_cliente))

# Vehículos endpoints
@api_router.post("/vehiculos", response_model=Vehiculo)
async def crear_vehiculo(vehiculo: VehiculoCreate):
    # Verificar que el cliente existe
    cliente = await db.clientes.find_one({"id": vehiculo.cliente_id})
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    vehiculo_dict = vehiculo.dict()
    vehiculo_obj = Vehiculo(**vehiculo_dict)
    vehiculo_data = prepare_for_mongo(vehiculo_obj.dict())
    await db.vehiculos.insert_one(vehiculo_data)
    return vehiculo_obj

@api_router.get("/vehiculos", response_model=List[Vehiculo])
async def obtener_vehiculos(cliente_id: Optional[str] = Query(None)):
    query = {}
    if cliente_id:
        query["cliente_id"] = cliente_id
    
    vehiculos = await db.vehiculos.find(query).to_list(1000)
    return [Vehiculo(**parse_from_mongo(vehiculo)) for vehiculo in vehiculos]

@api_router.get("/vehiculos/{vehiculo_id}", response_model=Vehiculo)
async def obtener_vehiculo(vehiculo_id: str):
    vehiculo = await db.vehiculos.find_one({"id": vehiculo_id})
    if not vehiculo:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    return Vehiculo(**parse_from_mongo(vehiculo))

# Órdenes de servicio endpoints
@api_router.post("/ordenes", response_model=OrdenServicio)
async def crear_orden_servicio(orden: OrdenServicioCreate):
    # Verificar que cliente y vehículo existen
    cliente = await db.clientes.find_one({"id": orden.cliente_id})
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    vehiculo = await db.vehiculos.find_one({"id": orden.vehiculo_id})
    if not vehiculo:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    orden_dict = orden.dict()
    orden_obj = OrdenServicio(**orden_dict)
    orden_data = prepare_for_mongo(orden_obj.dict())
    await db.ordenes_servicio.insert_one(orden_data)
    return orden_obj

@api_router.get("/ordenes", response_model=List[OrdenServicio])
async def obtener_ordenes(
    status: Optional[ServiceStatus] = Query(None),
    cliente_id: Optional[str] = Query(None)
):
    query = {}
    if status:
        query["status"] = status
    if cliente_id:
        query["cliente_id"] = cliente_id
    
    ordenes = await db.ordenes_servicio.find(query).sort("created_at", -1).to_list(1000)
    return [OrdenServicio(**parse_from_mongo(orden)) for orden in ordenes]

@api_router.get("/ordenes/{orden_id}", response_model=OrdenServicio)
async def obtener_orden(orden_id: str):
    orden = await db.ordenes_servicio.find_one({"id": orden_id})
    if not orden:
        raise HTTPException(status_code=404, detail="Orden de servicio no encontrada")
    return OrdenServicio(**parse_from_mongo(orden))

@api_router.put("/ordenes/{orden_id}/status")
async def actualizar_status_orden(orden_id: str, status: ServiceStatus):
    update_data = {
        "status": status,
        "updated_at": datetime.now(timezone.utc)
    }
    
    if status == ServiceStatus.ENTREGADO:
        update_data["salida"] = datetime.now(timezone.utc)
    
    update_data = prepare_for_mongo(update_data)
    
    result = await db.ordenes_servicio.update_one(
        {"id": orden_id}, 
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Orden de servicio no encontrada")
    
    return {"message": "Status actualizado correctamente"}

# Usuarios endpoints
@api_router.post("/usuarios", response_model=Usuario)
async def crear_usuario(usuario: UsuarioCreate):
    usuario_dict = usuario.dict()
    usuario_obj = Usuario(**usuario_dict)
    usuario_data = prepare_for_mongo(usuario_obj.dict())
    await db.usuarios.insert_one(usuario_data)
    return usuario_obj

@api_router.get("/usuarios", response_model=List[Usuario])
async def obtener_usuarios():
    usuarios = await db.usuarios.find({"activo": True}).to_list(1000)
    return [Usuario(**parse_from_mongo(usuario)) for usuario in usuarios]

# Dashboard/Stats endpoints
@api_router.get("/dashboard/stats")
async def obtener_estadisticas():
    total_clientes = await db.clientes.count_documents({})
    total_vehiculos = await db.vehiculos.count_documents({})
    ordenes_pendientes = await db.ordenes_servicio.count_documents({"status": ServiceStatus.PENDIENTE})
    ordenes_proceso = await db.ordenes_servicio.count_documents({"status": ServiceStatus.EN_PROCESO})
    ordenes_hoy = await db.ordenes_servicio.count_documents({
        "created_at": {
            "$gte": datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        }
    })
    
    return {
        "total_clientes": total_clientes,
        "total_vehiculos": total_vehiculos,
        "ordenes_pendientes": ordenes_pendientes,
        "ordenes_en_proceso": ordenes_proceso,
        "ordenes_hoy": ordenes_hoy
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()