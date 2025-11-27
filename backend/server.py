from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from databases import Database
from sqlalchemy import MetaData, Table, Column, Integer, String, DateTime
import os
from dotenv import load_dotenv

# Cargar variables desde .env (local)
load_dotenv()

# Variables de entorno (con fallback seguro)
DATABASE_URL = os.getenv("DATABASE_URL")
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*").split(",")

app = FastAPI()

# Middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Conexión DB
database = Database(DATABASE_URL)
metadata = MetaData()

# Tabla ordenes_servicio
ordenes_servicio = Table(
    "ordenes_servicio",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("cliente", String),
    Column("descripcion", String),
    Column("created_at", DateTime),
)

# Tabla clientes
clientes = Table(
    "clientes",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("nombre", String),
    Column("email", String),
)

# Eventos lifecycle
@app.on_event("startup")
async def startup():
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# Endpoints
@app.get("/api/ordenes")
async def obtener_ordenes():
    query = ordenes_servicio.select().order_by(ordenes_servicio.c.created_at.desc())
    resultados = await database.fetch_all(query)
    return resultados

@app.get("/api/dashboard/stats")
async def obtener_estadisticas():
    total_clientes = await database.fetch_val(clientes.count())
    return {"total_clientes": total_clientes}
