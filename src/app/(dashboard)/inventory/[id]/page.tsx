'use client';

import { notFound, useParams } from 'next/navigation';
import {
  ChevronLeft,
  Calendar,
  Wrench,
  Tag,
  MapPin,
  Barcode,
  Building,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Briefcase,
  Cpu,
  Puzzle,
  FileText,
  DollarSign,
  ShieldCheck,
  Building2,
  History,
  HardDrive,
  Package,
  CheckSquare,
  Info,
  Users,
  Ship,
  Truck,
  FilePlus,
  Upload,
  FilePlus2,
  Eye,
  Trash2,
  Search,
  Pencil,
} from 'lucide-react';
import React, { useState } from 'react';
import Image from 'next/image';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { EOLForecaster } from './components/eol-forecaster';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EquipmentContext } from '@/context/equipment-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { CompanyContext } from '@/context/company-context';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';


const riskTextMap = {
    I: 'Clase I – Riesgo Bajo',
    IIa: 'Clase IIA – Riesgo Moderado',
    IIb: 'Clase IIB – Riesgo Alto',
    III: 'Clase III – Riesgo Muy Alto',
} as const;

type Document = { 
  id: string; 
  name: string; 
  date: string; 
  author: string 
};

const INITIAL_REPORTS: Document[] = [
    { id: 'RMP-001', name: 'RMP - NVM0001', date: '2024-05-24', author: 'Jane Doe' },
    { id: 'CAL-002', name: 'CAL - XYZ002', date: '2024-06-15', author: 'John Smith' },
    { id: 'INC-003', name: 'INC - ABC003', date: '2024-07-01', author: 'Jane Doe' },
];

const INITIAL_CERTIFICATES: Document[] = [
  { id: 'CERT-001', name: 'Certificado de Calibración', date: '2024-01-20', author: 'Metrology Inc.' },
];


function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
      <p className="text-sm font-semibold ml-6">{value || 'N/A'}</p>
    </div>
  )
}

function CheckboxItem({ label, id, checked }: { label: string, id: string, checked: boolean }) {
    return (
        <div className="flex items-center gap-2">
            <Checkbox id={id} checked={checked} disabled />
            <label htmlFor={id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {label}
            </label>
        </div>
    )
}

export default function EquipmentDetailPage() {
  const params = useParams();
  const { equipmentList } = React.useContext(EquipmentContext);
  const { companyName } = React.useContext(CompanyContext);
  
  const [reports, setReports] = useState<Document[]>(INITIAL_REPORTS);
  const [certificates, setCertificates] = useState<Document[]>(INITIAL_CERTIFICATES);

  const [reportSearchTerm, setReportSearchTerm] = useState('');
  const [certificateSearchTerm, setCertificateSearchTerm] = useState('');
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [documentToEdit, setDocumentToEdit] = useState<Document | null>(null);
  const [editDialogType, setEditDialogType] = useState<'report' | 'certificate' | null>(null);
  
  const equipment = equipmentList.find((e) => e.id === params.id);

  if (!equipment) {
    if (equipmentList.length === 0) {
      return <div>Cargando...</div>;
    }
    notFound();
  }

  const getMostRecentDate = (docs: Document[]): string => {
    if (docs.length === 0) return 'N/A';
    
    const mostRecentDoc = docs.reduce((latest, current) => {
        return new Date(current.date) > new Date(latest.date) ? current : latest;
    });

    return new Date(mostRecentDoc.date + 'T00:00:00').toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
  };

  const lastMaintenanceDate = getMostRecentDate(reports);
  const lastCalibrationDate = getMostRecentDate(certificates);
  
  const riskLabel = riskTextMap[equipment.risk as keyof typeof riskTextMap] || equipment.risk;

  const statusConfig = {
      Activo: {
        icon: CheckCircle,
        variant: 'success',
        label: 'ACTIVO',
      },
      'Fuera de Servicio': {
        icon: AlertTriangle,
        variant: 'warning',
        label: 'FUERA DE SERVICIO',
      },
      'Dado de baja': {
        icon: XCircle,
        variant: 'destructive',
        label: 'DADO DE BAJA',
      },
  } as const;
  const currentStatus = equipment.status as keyof typeof statusConfig;
  const statusInfo = statusConfig[currentStatus];

  const filteredReports = reports.filter(report =>
    report.name.toLowerCase().includes(reportSearchTerm.toLowerCase())
  );

  const filteredCertificates = certificates.filter(cert =>
    cert.name.toLowerCase().includes(certificateSearchTerm.toLowerCase())
  );
  
  const handleEditDocument = (doc: Document, type: 'report' | 'certificate') => {
    setDocumentToEdit({ ...doc });
    setEditDialogType(type);
    setIsEditDialogOpen(true);
  };
  
  const handleSaveDocument = () => {
    if (!documentToEdit || !editDialogType) return;

    if (editDialogType === 'report') {
        setReports(reports.map(r => r.id === documentToEdit!.id ? documentToEdit! : r));
    } else if (editDialogType === 'certificate') {
        setCertificates(certificates.map(c => c.id === documentToEdit!.id ? documentToEdit! : c));
    }

    setIsEditDialogOpen(false);
    setDocumentToEdit(null);
    setEditDialogType(null);
  };
  
  const handleDeleteDocument = (docId: string, type: 'report' | 'certificate') => {
    if (type === 'report') {
      setReports(reports.filter(r => r.id !== docId));
    } else if (type === 'certificate') {
      setCertificates(certificates.filter(c => c.id !== docId));
    }
  }


  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon" className="h-7 w-7">
          <Link href="/inventory">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Atrás</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          HOJA DE VIDA
        </h1>
        <div className="items-center gap-2 md:ml-auto flex">
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="uppercase">ELIMINAR</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción no se puede deshacer. Esto eliminará permanentemente
                        el equipo y todos sus datos asociados de nuestros servidores.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction>Continuar</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button asChild size="sm" className="uppercase bg-[#256dbf] hover:bg-[#256dbf]/90 text-white">
            <Link href={`/inventory/${equipment.id}/edit`}>EDITAR</Link>
          </Button>
        </div>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Tabs defaultValue="informacion">
                <TabsList className="grid w-full grid-cols-4 bg-accent text-primary-foreground">
                    <TabsTrigger value="informacion" className="uppercase data-[state=active]:bg-background data-[state=active]:text-foreground">Información</TabsTrigger>
                    <TabsTrigger value="reportes" className="uppercase data-[state=active]:bg-background data-[state=active]:text-foreground">Reportes</TabsTrigger>
                    <TabsTrigger value="certificados" className="uppercase data-[state=active]:bg-background data-[state=active]:text-foreground">Certificados</TabsTrigger>
                    <TabsTrigger value="documentos" className="uppercase data-[state=active]:bg-background data-[state=active]:text-foreground">Documentos</TabsTrigger>
                </TabsList>
                <TabsContent value="informacion">
                   <div className="grid gap-6 mt-6">
                        <Card>
                             <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                                <FileText className="h-5 w-5" />
                                <CardTitle>Información General del Equipo</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 grid md:grid-cols-3 gap-6">
                                <DetailItem icon={Tag} label="Nombre del Equipo" value={equipment.name} />
                                <DetailItem icon={Building} label="Marca" value={equipment.manufacturer} />
                                <DetailItem icon={Puzzle} label="Modelo" value={equipment.model} />
                                <DetailItem icon={Barcode} label="Serie" value={equipment.serial} />
                                <DetailItem icon={HardDrive} label="ID Interno" value={equipment.id} />
                                <DetailItem icon={FileText} label="Registro Sanitario" value={equipment.invima} />
                                <DetailItem icon={Building2} label="Sede" value={"Sede Principal"} />
                                <DetailItem icon={MapPin} label="Ubicación" value={equipment.location} />
                                <DetailItem icon={Users} label="Institución" value={companyName} />
                                <DetailItem icon={Briefcase} label="Clasificación por Uso" value={"Diagnóstico"} />
                                <DetailItem icon={AlertTriangle} label="Clasificación de Riesgo" value={riskLabel} />
                                {statusInfo && (
                                  <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                      <statusInfo.icon className="h-4 w-4" />
                                      <span>Estado</span>
                                    </div>

                                    <div className="ml-6">
                                      <Badge variant={statusInfo.variant}>
                                        {statusInfo.label}
                                      </Badge>
                                    </div>
                                  </div>
                                )}
                            </CardContent>
                        </Card>

                        <div className="grid md:grid-cols-2 gap-6">
                             <Card>
                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                    <Package className="h-5 w-5" />
                                    <CardTitle className="text-base font-semibold">Accesorios y Observaciones</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                                        <li>Sensor SpO2 para adulto y pediátrico.</li>
                                        <li>Brazalete de PNI mediano.</li>
                                        <li>Cable de ECG de 5 derivaciones.</li>
                                        <li><span className="font-semibold">Observación:</span> El equipo presenta una pequeña muesca en la carcasa lateral que no afecta su funcionamiento.</li>
                                    </ul>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                    <Info className="h-5 w-5" />
                                    <CardTitle className="text-base font-semibold">Descripción y Uso</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        El {equipment.name} {equipment.model} es un dispositivo médico avanzado utilizado para la monitorización continua de signos vitales en pacientes críticos. Su principal aplicación es en Unidades de Cuidados Intensivos y salas de emergencia.
                                    </p>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                    <Cpu className="h-5 w-5" />
                                    <CardTitle className="text-base font-semibold">Información Técnica</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                                        <li>Tecnología de medición: Oscilometría y pletismografía.</li>
                                        <li>Pantalla: Táctil de 12 pulgadas.</li>
                                        <li>Batería: Iones de Litio, 4 horas de autonomía.</li>
                                        <li>Conectividad: Wi-Fi, Ethernet, HL7.</li>
                                    </ul>
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader className="flex-row items-center gap-2 space-y-0">
                                    <History className="h-5 w-5" />
                                    <CardTitle className="text-base font-semibold">Registro Histórico</CardTitle>
                                </CardHeader>
                                <CardContent className="grid grid-cols-2 gap-x-4 gap-y-4 pt-2">
                                    <DetailItem icon={Wrench} label="Tipo de Adquisición" value="Compra Directa" />
                                    <DetailItem icon={Building} label="Fabricante" value={equipment.manufacturer} />
                                    <DetailItem icon={Ship} label="Importador" value="Importec S.A.S." />
                                    <DetailItem icon={Truck} label="Proveedor" value="Gemedco" />
                                    <DetailItem icon={Calendar} label="Fecha Adquisición" value="2022-12-01" />
                                    <DetailItem icon={Calendar} label="Fecha Instalación" value={equipment.installationDate} />
                                    <DetailItem icon={DollarSign} label="Precio" value="COP 60,000,000" />
                                    <DetailItem icon={ShieldCheck} label="Garantía" value="24 meses" />
                                </CardContent>
                            </Card>
                        </div>
                   </div>
                </TabsContent>
                <TabsContent value="reportes">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Reportes</CardTitle>
                            <div className="flex items-center gap-2">
                              <div className="relative">
                                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input 
                                      placeholder="Buscar reportes..." 
                                      className="pl-8" 
                                      value={reportSearchTerm}
                                      onChange={(e) => setReportSearchTerm(e.target.value)}
                                  />
                              </div>
                               <DropdownMenu>
                                 <DropdownMenuTrigger asChild>
                                     <Button size="icon" className="bg-slate-600 hover:bg-slate-700 text-white">
                                       <FilePlus className="h-4 w-4" />
                                       <span className="sr-only">Crear o Subir Reporte</span>
                                     </Button>
                                 </DropdownMenuTrigger>
                                 <DropdownMenuContent align="end">
                                   <DropdownMenuItem>
                                     <FilePlus2 className="mr-2 h-4 w-4" />
                                     <span>Generar reporte</span>
                                   </DropdownMenuItem>
                                   <DropdownMenuItem>
                                     <Upload className="mr-2 h-4 w-4" />
                                     <span>Subir documento</span>
                                   </DropdownMenuItem>
                                 </DropdownMenuContent>
                               </DropdownMenu>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {filteredReports.length > 0 ? (
                                filteredReports.map(report => (
                                    <Card key={report.id} className="flex items-center justify-between p-4">
                                        <div className="flex items-center gap-4">
                                            <FileText className="h-8 w-8 text-primary" />
                                            <div>
                                                <p className="font-semibold">{report.name}</p>
                                                <p className="text-xs text-muted-foreground">Creado el {new Date(report.date + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric'})} por {report.author}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <TooltipProvider>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button variant="outline" size="icon" className="bg-green-600 hover:bg-green-700 text-white border-green-700"><Eye className="h-4 w-4" /></Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Ver más</p>
                                              </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button variant="outline" size="icon" style={{ backgroundColor: '#256dd8', color: 'white' }} className="hover:bg-[#256dd8]/90 text-white border-transparent" onClick={() => handleEditDocument(report, 'report')}><Pencil className="h-4 w-4" /></Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Editar</p>
                                              </TooltipContent>
                                            </Tooltip>
                                            <AlertDialog>
                                              <Tooltip>
                                                  <TooltipTrigger asChild>
                                                      <AlertDialogTrigger asChild>
                                                          <div className={cn(buttonVariants({ variant: 'destructive', size: 'icon' }), "cursor-pointer")}>
                                                              <Trash2 className="h-4 w-4" />
                                                          </div>
                                                      </AlertDialogTrigger>
                                                  </TooltipTrigger>
                                                  <TooltipContent>
                                                      <p>Eliminar</p>
                                                  </TooltipContent>
                                              </Tooltip>
                                              <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                      <AlertDialogTitle>¿Estás realmente seguro?</AlertDialogTitle>
                                                      <AlertDialogDescription>
                                                          Esta acción no se puede deshacer. Esto eliminará permanentemente el documento.
                                                      </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                      <AlertDialogAction onClick={() => handleDeleteDocument(report.id, 'report')}>Continuar</AlertDialogAction>
                                                  </AlertDialogFooter>
                                              </AlertDialogContent>
                                          </AlertDialog>
                                          </TooltipProvider>
                                        </div>
                                    </Card>
                                ))
                           ) : (
                            <div className="flex flex-col items-center justify-center text-center p-10 border-2 border-dashed rounded-md">
                                <Search className="h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">No se encontraron resultados</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Intenta con otro término de búsqueda.
                                </p>
                            </div>
                           )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="certificados">
                   <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Certificados</CardTitle>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Buscar certificados..." 
                                        className="pl-8" 
                                        value={certificateSearchTerm}
                                        onChange={(e) => setCertificateSearchTerm(e.target.value)}
                                    />
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button size="icon" className="bg-slate-600 hover:bg-slate-700 text-white">
                                            <FilePlus className="h-4 w-4" />
                                            <span className="sr-only">Crear o Subir Certificado</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>
                                            <FilePlus2 className="mr-2 h-4 w-4" />
                                            <span>Generar Certificado</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <Upload className="mr-2 h-4 w-4" />
                                            <span>Subir documento</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {filteredCertificates.length > 0 ? (
                                filteredCertificates.map(cert => (
                                    <Card key={cert.id} className="flex items-center justify-between p-4">
                                        <div className="flex items-center gap-4">
                                            <FileText className="h-8 w-8 text-primary" />
                                            <div>
                                                <p className="font-semibold">{cert.name}</p>
                                                <p className="text-xs text-muted-foreground">Creado el {new Date(cert.date + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric'})} por {cert.author}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <TooltipProvider>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button variant="outline" size="icon" className="bg-green-600 hover:bg-green-700 text-white border-green-700"><Eye className="h-4 w-4" /></Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Ver más</p>
                                              </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button variant="outline" size="icon" style={{ backgroundColor: '#256dd8', color: 'white' }} className="hover:bg-[#256dd8]/90 text-white border-transparent" onClick={() => handleEditDocument(cert, 'certificate')}><Pencil className="h-4 w-4" /></Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Editar</p>
                                              </TooltipContent>
                                            </Tooltip>
                                            <AlertDialog>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <AlertDialogTrigger asChild>
                                                            <div className={cn(buttonVariants({ variant: 'destructive', size: 'icon' }), "cursor-pointer")}>
                                                                <Trash2 className="h-4 w-4" />
                                                            </div>
                                                        </AlertDialogTrigger>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Eliminar</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>¿Estás realmente seguro?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Esta acción no se puede deshacer. Esto eliminará permanentemente el documento.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteDocument(cert.id, 'certificate')}>Continuar</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                          </TooltipProvider>
                                        </div>
                                    </Card>
                                ))
                           ) : (
                            <div className="flex flex-col items-center justify-center text-center p-10 border-2 border-dashed rounded-md">
                                <Search className="h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">No se encontraron resultados</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {certificateSearchTerm ? "Intenta con otro término de búsqueda." : "Crea o sube el primer certificado."}
                                </p>
                            </div>
                           )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="documentos">
                    <Card>
                        <CardHeader>
                            <CardTitle>Documentos</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                           <div className="flex flex-col items-center justify-center text-center p-10 border-2 border-dashed rounded-md">
                                <FileText className="h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">No hay documentos</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Crea o sube el primer documento para este equipo.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>

        <div className="grid auto-rows-max items-start gap-6">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative aspect-video">
                  <Image
                    src={equipment.imageUrl}
                    alt={`Imagen de ${equipment.name}`}
                    fill
                    className="object-contain"
                    style={{ transform: `scale(${equipment.imageZoom || 1})` }}
                  />
                </div>
              </CardContent>
            </Card>
            <EOLForecaster equipment={equipment} />
             <Card>
                <CardHeader className="flex-row items-center gap-2 space-y-0">
                    <Calendar className="h-5 w-5" />
                    <CardTitle className="text-base font-semibold">Cronograma</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4 text-sm">
                    <div className="space-y-1">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Último Mantenimiento</span>
                            <span className="font-semibold">{lastMaintenanceDate}</span>
                        </div>
                        <p className="text-xs text-muted-foreground ml-1">Periodicidad: Semestral</p>
                    </div>
                     <div className="space-y-1">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Última Calibración</span>
                            <span className="font-semibold">{lastCalibrationDate}</span>
                        </div>
                        <p className="text-xs text-muted-foreground ml-1">Periodicidad: Anual</p>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex-row items-center gap-2 space-y-0">
                    <CheckSquare className="h-5 w-5" />
                    <CardTitle className="text-base font-semibold">Documentación Requerida</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-x-4 gap-y-2 pt-4">
                    <CheckboxItem id="invima" label="Registro INVIMA" checked={true} />
                    <CheckboxItem id="importacion" label="Declaración de Importación" checked={true} />
                    <CheckboxItem id="manual_usuario" label="Manual de Usuario" checked={true} />
                    <CheckboxItem id="manual_servicio" label="Manual de Servicio" checked={false} />
                    <CheckboxItem id="guia_rapida" label="Guía Rápida" checked={true} />
                    <CheckboxItem id="otro" label="Otro (No Aplica)" checked={false} />
                </CardContent>
            </Card>
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Documento</DialogTitle>
            <DialogDescription>
              Realiza cambios en el documento. Haz clic en guardar cuando termines.
            </DialogDescription>
          </DialogHeader>
          {documentToEdit && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="report-name" className="text-right">
                  Nombre
                </Label>
                <Input
                  id="report-name"
                  value={documentToEdit.name}
                  onChange={(e) => setDocumentToEdit(prev => prev ? { ...prev, name: e.target.value } : null)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="report-date" className="text-right">
                  Fecha
                </Label>
                <Input
                  id="report-date"
                  type="date"
                  value={documentToEdit.date}
                  onChange={(e) => setDocumentToEdit(prev => prev ? { ...prev, date: e.target.value } : null)}
                  className="col-span-3"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { setIsEditDialogOpen(false); setDocumentToEdit(null); }}>Cancelar</Button>
            <Button type="submit" onClick={handleSaveDocument}>Guardar Cambios</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
    
    

    


    

    