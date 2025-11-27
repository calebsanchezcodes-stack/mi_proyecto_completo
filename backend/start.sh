#!/bin/bash
# Iniciar backend FastAPI en Railway
uvicorn server:app --host 0.0.0.0 --port $PORT
