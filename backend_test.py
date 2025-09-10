#!/usr/bin/env python3
"""
Backend API Testing for ED&M Taller Management System
Tests all CRUD operations and endpoints
"""

import requests
import sys
import json
from datetime import datetime

class TallerAPITester:
    def __init__(self, base_url="https://taller-digital-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_ids = {
            'cliente': None,
            'vehiculo': None,
            'orden': None
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def make_request(self, method, endpoint, data=None, expected_status=200):
        """Make HTTP request and validate response"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            
            success = response.status_code == expected_status
            response_data = {}
            
            if response.headers.get('content-type', '').startswith('application/json'):
                try:
                    response_data = response.json()
                except:
                    pass
            
            return success, response.status_code, response_data
            
        except requests.exceptions.RequestException as e:
            return False, 0, {"error": str(e)}

    def test_health_check(self):
        """Test API health check"""
        success, status, data = self.make_request('GET', '', expected_status=200)
        details = f"Status: {status}"
        if success and 'message' in data:
            details += f" - {data['message']}"
        return self.log_test("Health Check", success, details)

    def test_create_cliente(self):
        """Test creating a new client"""
        cliente_data = {
            "nombre": "Juan Pérez",
            "telefono": "555-0123",
            "email": "juan@test.com"
        }
        
        success, status, data = self.make_request('POST', 'clientes', cliente_data, 200)
        
        if success and 'id' in data:
            self.created_ids['cliente'] = data['id']
            details = f"Status: {status} - Cliente ID: {data['id']}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Create Cliente", success, details)

    def test_get_clientes(self):
        """Test getting all clients"""
        success, status, data = self.make_request('GET', 'clientes', expected_status=200)
        
        if success and isinstance(data, list):
            details = f"Status: {status} - Found {len(data)} clientes"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Clientes", success, details)

    def test_get_cliente_by_id(self):
        """Test getting specific client by ID"""
        if not self.created_ids['cliente']:
            return self.log_test("Get Cliente by ID", False, "No cliente ID available")
        
        endpoint = f"clientes/{self.created_ids['cliente']}"
        success, status, data = self.make_request('GET', endpoint, expected_status=200)
        
        if success and data.get('nombre') == 'Juan Pérez':
            details = f"Status: {status} - Cliente: {data.get('nombre')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Cliente by ID", success, details)

    def test_update_cliente(self):
        """Test updating a client"""
        if not self.created_ids['cliente']:
            return self.log_test("Update Cliente", False, "No cliente ID available")
        
        update_data = {
            "nombre": "Juan Pérez Actualizado",
            "telefono": "555-0123",
            "email": "juan.updated@test.com"
        }
        
        endpoint = f"clientes/{self.created_ids['cliente']}"
        success, status, data = self.make_request('PUT', endpoint, update_data, 200)
        
        if success and data.get('nombre') == 'Juan Pérez Actualizado':
            details = f"Status: {status} - Updated name: {data.get('nombre')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Update Cliente", success, details)

    def test_create_vehiculo(self):
        """Test creating a new vehicle"""
        if not self.created_ids['cliente']:
            return self.log_test("Create Vehiculo", False, "No cliente ID available")
        
        vehiculo_data = {
            "cliente_id": self.created_ids['cliente'],
            "marca": "Toyota",
            "modelo": "Corolla",
            "color": "Azul",
            "año": 2020,
            "placas": "ABC-123",
            "numero_serie": "1234567890",
            "kilometraje": 25000
        }
        
        success, status, data = self.make_request('POST', 'vehiculos', vehiculo_data, 200)
        
        if success and 'id' in data:
            self.created_ids['vehiculo'] = data['id']
            details = f"Status: {status} - Vehiculo ID: {data['id']} - {data.get('marca')} {data.get('modelo')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Create Vehiculo", success, details)

    def test_get_vehiculos(self):
        """Test getting all vehicles"""
        success, status, data = self.make_request('GET', 'vehiculos', expected_status=200)
        
        if success and isinstance(data, list):
            details = f"Status: {status} - Found {len(data)} vehiculos"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Vehiculos", success, details)

    def test_get_vehiculos_by_cliente(self):
        """Test filtering vehicles by client"""
        if not self.created_ids['cliente']:
            return self.log_test("Get Vehiculos by Cliente", False, "No cliente ID available")
        
        endpoint = f"vehiculos?cliente_id={self.created_ids['cliente']}"
        success, status, data = self.make_request('GET', endpoint, expected_status=200)
        
        if success and isinstance(data, list) and len(data) > 0:
            details = f"Status: {status} - Found {len(data)} vehiculos for cliente"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Vehiculos by Cliente", success, details)

    def test_get_vehiculo_by_id(self):
        """Test getting specific vehicle by ID"""
        if not self.created_ids['vehiculo']:
            return self.log_test("Get Vehiculo by ID", False, "No vehiculo ID available")
        
        endpoint = f"vehiculos/{self.created_ids['vehiculo']}"
        success, status, data = self.make_request('GET', endpoint, expected_status=200)
        
        if success and data.get('marca') == 'Toyota':
            details = f"Status: {status} - Vehiculo: {data.get('marca')} {data.get('modelo')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Vehiculo by ID", success, details)

    def test_create_orden_servicio(self):
        """Test creating a service order"""
        if not self.created_ids['cliente'] or not self.created_ids['vehiculo']:
            return self.log_test("Create Orden Servicio", False, "Missing cliente or vehiculo ID")
        
        orden_data = {
            "cliente_id": self.created_ids['cliente'],
            "vehiculo_id": self.created_ids['vehiculo'],
            "trabajo_realizar": "Cambio de aceite y filtros",
            "observaciones": "Revisar frenos",
            "ingreso_grua": False,
            "nivel_combustible": "1/2",
            "inventario": {
                "gato": True,
                "herramientas": True,
                "triangulos": False,
                "tapetes": True,
                "llanta_refaccion": True,
                "extintor": False,
                "antena": True,
                "emblemas": True,
                "tapones_rueda": True,
                "cables": False,
                "estereo": True,
                "encendedor": False
            },
            "danos_vehiculo": {
                "lado_derecho": ["Rayón menor en puerta"],
                "frente": [],
                "detras": [],
                "lado_izquierdo": []
            },
            "mecanico_asignado": "Carlos Méndez",
            "costo_estimado": 1500.0
        }
        
        success, status, data = self.make_request('POST', 'ordenes', orden_data, 200)
        
        if success and 'id' in data:
            self.created_ids['orden'] = data['id']
            details = f"Status: {status} - Orden ID: {data['id']} - Folio: {data.get('numero_folio')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Create Orden Servicio", success, details)

    def test_get_ordenes(self):
        """Test getting all service orders"""
        success, status, data = self.make_request('GET', 'ordenes', expected_status=200)
        
        if success and isinstance(data, list):
            details = f"Status: {status} - Found {len(data)} ordenes"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Ordenes", success, details)

    def test_get_orden_by_id(self):
        """Test getting specific service order by ID"""
        if not self.created_ids['orden']:
            return self.log_test("Get Orden by ID", False, "No orden ID available")
        
        endpoint = f"ordenes/{self.created_ids['orden']}"
        success, status, data = self.make_request('GET', endpoint, expected_status=200)
        
        if success and data.get('trabajo_realizar') == 'Cambio de aceite y filtros':
            details = f"Status: {status} - Trabajo: {data.get('trabajo_realizar')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Get Orden by ID", success, details)

    def test_update_orden_status(self):
        """Test updating service order status"""
        if not self.created_ids['orden']:
            return self.log_test("Update Orden Status", False, "No orden ID available")
        
        endpoint = f"ordenes/{self.created_ids['orden']}/status?status=en_proceso"
        success, status, data = self.make_request('PUT', endpoint, None, 200)
        
        if success and 'message' in data:
            details = f"Status: {status} - {data.get('message')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Update Orden Status", success, details)

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        success, status, data = self.make_request('GET', 'dashboard/stats', expected_status=200)
        
        if success and 'total_clientes' in data:
            details = f"Status: {status} - Clientes: {data.get('total_clientes')}, Vehiculos: {data.get('total_vehiculos')}, Ordenes Pendientes: {data.get('ordenes_pendientes')}"
        else:
            details = f"Status: {status} - Response: {data}"
        
        return self.log_test("Dashboard Stats", success, details)

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting ED&M Taller API Tests")
        print("=" * 50)
        
        # Health check
        self.test_health_check()
        
        # Cliente tests
        self.test_create_cliente()
        self.test_get_clientes()
        self.test_get_cliente_by_id()
        self.test_update_cliente()
        
        # Vehiculo tests
        self.test_create_vehiculo()
        self.test_get_vehiculos()
        self.test_get_vehiculos_by_cliente()
        self.test_get_vehiculo_by_id()
        
        # Orden servicio tests
        self.test_create_orden_servicio()
        self.test_get_ordenes()
        self.test_get_orden_by_id()
        self.test_update_orden_status()
        
        # Dashboard tests
        self.test_dashboard_stats()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests PASSED! Backend API is working correctly.")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests FAILED. Check the issues above.")
            return 1

def main():
    """Main test execution"""
    tester = TallerAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())