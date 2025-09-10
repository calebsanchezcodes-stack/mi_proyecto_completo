import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Checkbox } from "./components/ui/checkbox";
import { Badge } from "./components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { toast } from "sonner";
import { Toaster } from "./components/ui/sonner";
import { 
  Car, 
  Users, 
  FileText, 
  Plus, 
  Search, 
  Calendar,
  Wrench,
  BarChart3,
  Settings,
  Phone,
  Mail,
  MapPin,
  Fuel,
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Componente Dashboard
const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [ordenes, setOrdenes] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchOrdenes();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchOrdenes = async () => {
    try {
      const response = await axios.get(`${API}/ordenes`);
      setOrdenes(response.data.slice(0, 5)); // Solo las últimas 5
    } catch (error) {
      console.error('Error fetching ordenes:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pendiente': { variant: 'outline', icon: Clock, text: 'Pendiente' },
      'en_proceso': { variant: 'default', icon: Wrench, text: 'En Proceso' },
      'completado': { variant: 'secondary', icon: CheckCircle, text: 'Completado' },
      'entregado': { variant: 'success', icon: CheckCircle, text: 'Entregado' }
    };
    
    const config = statusConfig[status] || statusConfig['pendiente'];
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">ED&M Dashboard</h1>
          <p className="text-gray-600 mt-2">Sistema de Gestión Integral de Taller</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Mecánica en General</p>
          <p className="text-xs text-gray-400">{new Date().toLocaleDateString('es-MX')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Clientes Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-500 mr-3" />
              <div className="text-3xl font-bold text-gray-900">{stats.total_clientes || 0}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Vehículos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Car className="h-8 w-8 text-green-500 mr-3" />
              <div className="text-3xl font-bold text-gray-900">{stats.total_vehiculos || 0}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-500 mr-3" />
              <div className="text-3xl font-bold text-gray-900">{stats.ordenes_pendientes || 0}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">En Proceso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Wrench className="h-8 w-8 text-purple-500 mr-3" />
              <div className="text-3xl font-bold text-gray-900">{stats.ordenes_en_proceso || 0}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Órdenes Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-red-500 mr-3" />
              <div className="text-3xl font-bold text-gray-900">{stats.ordenes_hoy || 0}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Órdenes de Servicio Recientes
          </CardTitle>
          <CardDescription>
            Las últimas órdenes de servicio registradas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ordenes.map((orden) => (
              <div key={orden.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-gray-900">{orden.numero_folio}</span>
                    {getStatusBadge(orden.status)}
                  </div>
                  <p className="text-sm text-gray-600 truncate max-w-md">{orden.trabajo_realizar}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>{new Date(orden.created_at).toLocaleDateString('es-MX')}</span>
                    {orden.mecanico_asignado && <span>Mecánico: {orden.mecanico_asignado}</span>}
                  </div>
                </div>
                <div className="text-right">
                  {orden.costo_estimado && (
                    <p className="text-lg font-semibold text-green-600">
                      ${orden.costo_estimado.toLocaleString('es-MX')}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {ordenes.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay órdenes de servicio registradas</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Componente Clientes
const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', telefono: '', email: '' });

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      const response = await axios.get(`${API}/clientes`);
      setClientes(response.data);
    } catch (error) {
      console.error('Error fetching clientes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/clientes`, formData);
      toast.success('Cliente registrado exitosamente');
      setShowForm(false);
      setFormData({ nombre: '', telefono: '', email: '' });
      fetchClientes();
    } catch (error) {
      toast.error('Error al registrar cliente');
      console.error('Error creating cliente:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-600">Gestión de clientes del taller</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Cliente</DialogTitle>
              <DialogDescription>
                Ingresa los datos del cliente para registrarlo en el sistema
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre Completo</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="telefono">Teléfono</Label>
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email (Opcional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">Registrar Cliente</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clientes.map((cliente) => (
          <Card key={cliente.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                {cliente.nombre}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4" />
                  {cliente.telefono}
                </div>
                {cliente.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    {cliente.email}
                  </div>
                )}
                <div className="text-xs text-gray-500 pt-2">
                  Registrado: {new Date(cliente.created_at).toLocaleDateString('es-MX')}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {clientes.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">No hay clientes registrados</p>
          <Button onClick={() => setShowForm(true)} className="mt-4">
            Registrar Primer Cliente
          </Button>
        </div>
      )}
    </div>
  );
};

// Componente Órdenes de Servicio
const OrdenesServicio = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cliente_id: '',
    vehiculo_id: '',
    trabajo_realizar: '',
    observaciones: '',
    ingreso_grua: false,
    nivel_combustible: '1/2',
    inventario: {
      gato: false,
      herramientas: false,
      triangulos: false,
      tapetes: false,
      llanta_refaccion: false,
      extintor: false,
      antena: false,
      emblemas: false,
      tapones_rueda: false,
      cables: false,
      estereo: false,
      encendedor: false
    }
  });

  useEffect(() => {
    fetchOrdenes();
    fetchClientes();
    fetchVehiculos();
  }, []);

  const fetchOrdenes = async () => {
    try {
      const response = await axios.get(`${API}/ordenes`);
      setOrdenes(response.data);
    } catch (error) {
      console.error('Error fetching ordenes:', error);
    }
  };

  const fetchClientes = async () => {
    try {
      const response = await axios.get(`${API}/clientes`);
      setClientes(response.data);
    } catch (error) {
      console.error('Error fetching clientes:', error);
    }
  };

  const fetchVehiculos = async () => {
    try {
      const response = await axios.get(`${API}/vehiculos`);
      setVehiculos(response.data);
    } catch (error) {
      console.error('Error fetching vehiculos:', error);
    }
  };

  const getClienteNombre = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    return cliente ? cliente.nombre : 'Cliente no encontrado';
  };

  const getVehiculoInfo = (vehiculoId) => {
    const vehiculo = vehiculos.find(v => v.id === vehiculoId);
    return vehiculo ? `${vehiculo.marca} ${vehiculo.modelo} - ${vehiculo.placas}` : 'Vehículo no encontrado';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/ordenes`, formData);
      toast.success('Orden de servicio creada exitosamente');
      setShowForm(false);
      resetForm();
      fetchOrdenes();
    } catch (error) {
      toast.error('Error al crear orden de servicio');
      console.error('Error creating orden:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      cliente_id: '',
      vehiculo_id: '',
      trabajo_realizar: '',
      observaciones: '',
      ingreso_grua: false,
      nivel_combustible: '1/2',
      inventario: {
        gato: false,
        herramientas: false,
        triangulos: false,
        tapetes: false,
        llanta_refaccion: false,
        extintor: false,
        antena: false,
        emblemas: false,
        tapones_rueda: false,
        cables: false,
        estereo: false,
        encendedor: false
      }
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pendiente': { variant: 'outline', icon: Clock, text: 'Pendiente' },
      'en_proceso': { variant: 'default', icon: Wrench, text: 'En Proceso' },
      'completado': { variant: 'secondary', icon: CheckCircle, text: 'Completado' },
      'entregado': { variant: 'success', icon: CheckCircle, text: 'Entregado' }
    };
    
    const config = statusConfig[status] || statusConfig['pendiente'];
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const clientesConVehiculos = clientes.filter(cliente => 
    vehiculos.some(vehiculo => vehiculo.cliente_id === cliente.id)
  );

  const vehiculosDelCliente = vehiculos.filter(vehiculo => 
    vehiculo.cliente_id === formData.cliente_id
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Órdenes de Servicio</h1>
          <p className="text-gray-600">Gestión de órdenes de trabajo del taller</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" disabled={clientesConVehiculos.length === 0}>
              <Plus className="h-4 w-4" />
              Nueva Orden
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Nueva Orden de Servicio - ED&M
              </DialogTitle>
              <DialogDescription>
                Registro digitalizado basado en el formato actual del taller
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Cliente y Vehículo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cliente">Cliente</Label>
                  <Select value={formData.cliente_id} onValueChange={(value) => setFormData({ ...formData, cliente_id: value, vehiculo_id: '' })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientesConVehiculos.map((cliente) => (
                        <SelectItem key={cliente.id} value={cliente.id}>
                          {cliente.nombre} - {cliente.telefono}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="vehiculo">Vehículo</Label>
                  <Select value={formData.vehiculo_id} onValueChange={(value) => setFormData({ ...formData, vehiculo_id: value })} disabled={!formData.cliente_id}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar vehículo" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehiculosDelCliente.map((vehiculo) => (
                        <SelectItem key={vehiculo.id} value={vehiculo.id}>
                          {vehiculo.marca} {vehiculo.modelo} - {vehiculo.placas}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Ingreso en Grúa y Nivel de Combustible */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ingreso_grua"
                    checked={formData.ingreso_grua}
                    onCheckedChange={(checked) => setFormData({ ...formData, ingreso_grua: checked })}
                  />
                  <Label htmlFor="ingreso_grua" className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Ingreso en Grúa
                  </Label>
                </div>
                
                <div>
                  <Label htmlFor="combustible">Nivel de Combustible</Label>
                  <Select value={formData.nivel_combustible} onValueChange={(value) => setFormData({ ...formData, nivel_combustible: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="E">E (Vacío)</SelectItem>
                      <SelectItem value="1/4">1/4</SelectItem>
                      <SelectItem value="1/2">1/2</SelectItem>
                      <SelectItem value="3/4">3/4</SelectItem>
                      <SelectItem value="F">F (Lleno)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Trabajo a Realizar */}
              <div>
                <Label htmlFor="trabajo">Trabajo a Realizar</Label>
                <Textarea
                  id="trabajo"
                  value={formData.trabajo_realizar}
                  onChange={(e) => setFormData({ ...formData, trabajo_realizar: e.target.value })}
                  placeholder="Describe el trabajo que se realizará en el vehículo..."
                  rows={3}
                  required
                />
              </div>

              {/* Observaciones */}
              <div>
                <Label htmlFor="observaciones">Observaciones</Label>
                <Textarea
                  id="observaciones"
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  placeholder="Observaciones adicionales..."
                  rows={2}
                />
              </div>

              {/* Inventario */}
              <div>
                <Label className="text-base font-semibold">Inventario del Vehículo</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3 p-4 border rounded-lg bg-gray-50">
                  {Object.entries(formData.inventario).map(([key, value]) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={value}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          inventario: { ...formData.inventario, [key]: checked }
                        })}
                      />
                      <Label htmlFor={key} className="text-sm capitalize">
                        {key.replace('_', ' ')}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  Crear Orden de Servicio
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lista de Órdenes */}
      <div className="space-y-4">
        {ordenes.map((orden) => (
          <Card key={orden.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    {orden.numero_folio}
                  </CardTitle>
                  <CardDescription>
                    {getClienteNombre(orden.cliente_id)} - {getVehiculoInfo(orden.vehiculo_id)}
                  </CardDescription>
                </div>
                {getStatusBadge(orden.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-gray-700"><strong>Trabajo:</strong> {orden.trabajo_realizar}</p>
                {orden.observaciones && (
                  <p className="text-gray-600"><strong>Observaciones:</strong> {orden.observaciones}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(orden.created_at).toLocaleDateString('es-MX')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Fuel className="h-4 w-4" />
                    Combustible: {orden.nivel_combustible}
                  </div>
                  {orden.ingreso_grua && (
                    <div className="flex items-center gap-1 text-orange-600">
                      <AlertTriangle className="h-4 w-4" />
                      Ingreso en Grúa
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {ordenes.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">No hay órdenes de servicio registradas</p>
          {clientesConVehiculos.length === 0 ? (
            <p className="text-sm text-gray-400 mt-2">
              Primero necesitas registrar clientes y sus vehículos
            </p>
          ) : (
            <Button onClick={() => setShowForm(true)} className="mt-4">
              Crear Primera Orden
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

// Componente Vehículos
const Vehiculos = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cliente_id: '',
    marca: '',
    modelo: '',
    color: '',
    año: '',
    placas: '',
    numero_serie: '',
    kilometraje: 0
  });

  useEffect(() => {
    fetchVehiculos();
    fetchClientes();
  }, []);

  const fetchVehiculos = async () => {
    try {
      const response = await axios.get(`${API}/vehiculos`);
      setVehiculos(response.data);
    } catch (error) {
      console.error('Error fetching vehiculos:', error);
    }
  };

  const fetchClientes = async () => {
    try {
      const response = await axios.get(`${API}/clientes`);
      setClientes(response.data);
    } catch (error) {
      console.error('Error fetching clientes:', error);
    }
  };

  const getClienteNombre = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    return cliente ? cliente.nombre : 'Cliente no encontrado';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const vehiculoData = {
        ...formData,
        año: formData.año ? parseInt(formData.año) : null,
        kilometraje: parseInt(formData.kilometraje) || 0
      };
      await axios.post(`${API}/vehiculos`, vehiculoData);
      toast.success('Vehículo registrado exitosamente');
      setShowForm(false);
      setFormData({
        cliente_id: '',
        marca: '',
        modelo: '',
        color: '',
        año: '',
        placas: '',
        numero_serie: '',
        kilometraje: 0
      });
      fetchVehiculos();
    } catch (error) {
      toast.error('Error al registrar vehículo');
      console.error('Error creating vehiculo:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vehículos</h1>
          <p className="text-gray-600">Gestión de vehículos de clientes</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" disabled={clientes.length === 0}>
              <Plus className="h-4 w-4" />
              Registrar Vehículo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Vehículo</DialogTitle>
              <DialogDescription>
                Ingresa los datos del vehículo para registrarlo en el sistema
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="cliente_vehiculo">Cliente Propietario</Label>
                <Select value={formData.cliente_id} onValueChange={(value) => setFormData({ ...formData, cliente_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((cliente) => (
                      <SelectItem key={cliente.id} value={cliente.id}>
                        {cliente.nombre} - {cliente.telefono}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="marca">Marca</Label>
                  <Input
                    id="marca"
                    value={formData.marca}
                    onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="modelo">Modelo</Label>
                  <Input
                    id="modelo"
                    value={formData.modelo}
                    onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="año">Año</Label>
                  <Input
                    id="año"
                    type="number"
                    min="1980"
                    max="2025"
                    value={formData.año}
                    onChange={(e) => setFormData({ ...formData, año: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="placas">Placas</Label>
                <Input
                  id="placas"
                  value={formData.placas}
                  onChange={(e) => setFormData({ ...formData, placas: e.target.value.toUpperCase() })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="numero_serie">Número de Serie (Opcional)</Label>
                <Input
                  id="numero_serie"
                  value={formData.numero_serie}
                  onChange={(e) => setFormData({ ...formData, numero_serie: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="kilometraje">Kilometraje</Label>
                <Input
                  id="kilometraje"
                  type="number"
                  min="0"
                  value={formData.kilometraje}
                  onChange={(e) => setFormData({ ...formData, kilometraje: e.target.value })}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">Registrar Vehículo</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehiculos.map((vehiculo) => (
          <Card key={vehiculo.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5 text-green-500" />
                {vehiculo.marca} {vehiculo.modelo}
              </CardTitle>
              <CardDescription>
                Propietario: {getClienteNombre(vehiculo.cliente_id)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Color:</span>
                  <span className="font-medium">{vehiculo.color}</span>
                </div>
                {vehiculo.año && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Año:</span>
                    <span className="font-medium">{vehiculo.año}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Placas:</span>
                  <span className="font-medium font-mono bg-gray-100 px-2 py-1 rounded">
                    {vehiculo.placas}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Kilometraje:</span>
                  <span className="font-medium">{vehiculo.kilometraje.toLocaleString()} km</span>
                </div>
                <div className="text-xs text-gray-500 pt-2 border-t">
                  Registrado: {new Date(vehiculo.created_at).toLocaleDateString('es-MX')}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {vehiculos.length === 0 && (
        <div className="text-center py-12">
          <Car className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">No hay vehículos registrados</p>
          {clientes.length === 0 ? (
            <p className="text-sm text-gray-400 mt-2">
              Primero necesitas registrar clientes
            </p>
          ) : (
            <Button onClick={() => setShowForm(true)} className="mt-4">
              Registrar Primer Vehículo
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

// Componente Principal de Navegación
const Navigation = ({ activeView, setActiveView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'ordenes', label: 'Órdenes', icon: FileText },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'vehiculos', label: 'Vehículos', icon: Car },
  ];

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Wrench className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ED&M</h1>
                <p className="text-xs text-gray-500">Mecánica en General</p>
              </div>
            </div>
            
            <div className="flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeView === item.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Sistema Digital</p>
              <p className="text-xs text-gray-500">v1.0</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Componente Principal de la App
function App() {
  const [activeView, setActiveView] = useState('dashboard');

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'ordenes':
        return <OrdenesServicio />;
      case 'clientes':
        return <Clientes />;
      case 'vehiculos':
        return <Vehiculos />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeView={activeView} setActiveView={setActiveView} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActiveView()}
      </main>
      <Toaster />
    </div>
  );
}

export default App;