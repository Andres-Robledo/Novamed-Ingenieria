
'use client';

import * as React from 'react';
import { File, PlusCircle, Search, Eye, Printer, ListFilter, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import * as xlsx from 'xlsx';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { EquipmentContext, Equipment } from '@/context/equipment-context';
import { cn } from '@/lib/utils';


const statusConfig = {
  Activo: {
    icon: CheckCircle,
    color: 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300',
    label: 'Activo',
  },
  'Fuera de Servicio': {
    icon: AlertTriangle,
    color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300',
    label: 'Fuera de Servicio',
  },
  'Dado de baja': {
      icon: XCircle,
      color: 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300',
      label: 'Dado de baja',
  }
} as const;

const riskText = {
    'I': 'Clase I – Riesgo Bajo',
    'IIa': 'Clase IIA – Riesgo Moderado',
    'IIb': 'Clase IIB – Riesgo Alto',
    'III': 'Clase III – Riesgo Muy Alto',
} as const;

export default function InventoryPage() {
  const { equipmentList } = React.useContext(EquipmentContext);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filters, setFilters] = React.useState({
    manufacturer: '',
    model: '',
    risk: '',
    status: '',
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageInput, setPageInput] = React.useState(currentPage.toString());
  const itemsPerPage = 10;

  const [isAddButtonActive, setIsAddButtonActive] = React.useState(true);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);

  const handleFilterChange = (filterName: keyof typeof filters, value: string) => {
    const new_value = value === 'all' ? '' : value;
    setFilters(prev => ({...prev, [filterName]: new_value}));
    setCurrentPage(1);
  }

  const clearFilters = () => {
    setFilters({
      manufacturer: '',
      model: '',
      risk: '',
      status: '',
    });
    setSearchTerm('');
    setCurrentPage(1);
  }
  
  const filteredBySearch = equipmentList.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.serial.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableManufacturers = [...new Set(filteredBySearch.map(item => item.manufacturer))];
  const filteredByManufacturer = filters.manufacturer 
    ? filteredBySearch.filter(item => item.manufacturer === filters.manufacturer)
    : filteredBySearch;

  const availableModels = [...new Set(filteredByManufacturer.map(item => item.model))];
  const filteredByModel = filters.model
    ? filteredByManufacturer.filter(item => item.model === filters.model)
    : filteredByManufacturer;

  const availableRisks = [...new Set(filteredByModel.map(item => item.risk))];
  const filteredByRisk = filters.risk
    ? filteredByModel.filter(item => item.risk === filters.risk)
    : filteredByModel;
    
  const availableStatuses = [...new Set(filteredByRisk.map(item => item.status))];
  const filteredByStatus = filters.status
    ? filteredByRisk.filter(item => item.status === filters.status)
    : filteredByRisk;

  const filteredEquipment = filteredByStatus;

  const totalPages = Math.ceil(filteredEquipment.length / itemsPerPage);
  const paginatedEquipment = filteredEquipment.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageInput(e.target.value);
  };

  const handlePageInputSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const pageNumber = parseInt(pageInput, 10);
      if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages) {
        setCurrentPage(pageNumber);
      } else {
        setPageInput(currentPage.toString());
      }
    }
  };

  const handleExport = () => {
    const worksheet = xlsx.utils.json_to_sheet(filteredEquipment);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Equipos");
    xlsx.writeFile(workbook, "inventario_equipos.csv");
  };

  const handleOtherButtonEnter = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsAddButtonActive(false);
  };

  const handleOtherButtonLeave = () => {
    timerRef.current = setTimeout(() => {
      setIsAddButtonActive(true);
    }, 500);
  };

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const renderTableRows = (data: Equipment[]) => {
    if (data.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={8} className="h-24 text-center">
            No se encontraron resultados.
          </TableCell>
        </TableRow>
      );
    }
    return data.map((item) => {
      const StatusIcon = statusConfig[item.status as keyof typeof statusConfig]?.icon || 'span';
      const statusColor = statusConfig[item.status as keyof typeof statusConfig]?.color || '';
      const statusLabel = statusConfig[item.status as keyof typeof statusConfig]?.label || item.status;

      return (
        <TableRow key={item.id}>
          <TableCell className="font-medium text-center">{item.name}</TableCell>
          <TableCell className="hidden md:table-cell text-center">
            {item.manufacturer}
          </TableCell>
          <TableCell className="hidden md:table-cell text-center">{item.model}</TableCell>
          <TableCell className="text-center">{item.serial}</TableCell>
          <TableCell className="hidden md:table-cell text-center">{item.invima}</TableCell>
          <TableCell className="text-center">
            {riskText[item.risk as keyof typeof riskText] || 'NO ESPECIFICADO'}
          </TableCell>
          <TableCell className="text-center">
             <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div className={`flex items-center justify-center`}>
                           <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${statusColor}`}>
                             <StatusIcon className="h-5 w-5" />
                           </div>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{statusLabel}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
          </TableCell>
          <TableCell>
            <div className="flex items-center justify-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      asChild
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 hover:bg-[#256cbe] hover:text-white"
                    >
                      <Link href={`/inventory/${item.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Ver Más</span>
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Ver Más</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 hover:bg-red-600 hover:text-white"
                    >
                      <Printer className="h-4 w-4" />
                      <span className="sr-only">Generar Resumen</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Generar Resumen</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </TableCell>
        </TableRow>
      );
    });
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="flex items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                INVENTARIO DE EQUIPOS
              </h2>
              <p className="text-muted-foreground">
                Gestión integral de dispositivos médicos
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative flex-1 md:grow-0">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar equipo..."
                  className="w-full rounded-lg bg-background pl-8 lg:w-[320px]"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
               <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 gap-1"
                    onMouseEnter={handleOtherButtonEnter}
                    onMouseLeave={handleOtherButtonLeave}
                  >
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                      Filtrar
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel>Filtrar por</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="p-2 space-y-2">
                    <Select value={filters.manufacturer} onValueChange={(value) => handleFilterChange('manufacturer', value)}>
                        <SelectTrigger><SelectValue placeholder="Marca..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas las Marcas</SelectItem>
                            {availableManufacturers.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={filters.model} onValueChange={(value) => handleFilterChange('model', value)}>
                        <SelectTrigger><SelectValue placeholder="Modelo..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Modelos</SelectItem>
                            {availableModels.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={filters.risk} onValueChange={(value) => handleFilterChange('risk', value)}>
                        <SelectTrigger><SelectValue placeholder="Riesgo..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Riesgos</SelectItem>
                            {availableRisks.map(r => <SelectItem key={r} value={r}>{riskText[r as keyof typeof riskText]}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                        <SelectTrigger><SelectValue placeholder="Estado..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los Estados</SelectItem>
                            {availableStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={clearFilters}>
                    Limpiar Filtros
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button 
                size="sm" 
                variant="outline" 
                className="h-9 gap-1" 
                onClick={handleExport}
                onMouseEnter={handleOtherButtonEnter}
                onMouseLeave={handleOtherButtonLeave}
              >
                <File className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-rap">
                  Exportar
                </span>
              </Button>
              <Button 
                size="sm" 
                className={cn(
                  'h-9 gap-1 text-white transition-colors duration-300', 
                  isAddButtonActive ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 hover:bg-gray-500'
                )}
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Añadir Equipo
                </span>
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="relative w-full overflow-auto">
                <Table className="w-full" style={{ tableLayout: 'fixed' }}>
                  <TableHeader>
                    <TableRow className="bg-primary hover:bg-primary/90">
                      <TableHead className="font-bold text-primary-foreground text-center rounded-tl-lg" style={{ width: '15%' }}>
                        EQUIPO
                      </TableHead>
                      <TableHead className="hidden md:table-cell font-bold text-primary-foreground text-center" style={{ width: '15%' }}>
                        MARCA
                      </TableHead>
                      <TableHead className="hidden md:table-cell font-bold text-primary-foreground text-center" style={{ width: '15%' }}>
                        MODELO
                      </TableHead>
                      <TableHead className="font-bold text-primary-foreground text-center" style={{ width: '12.5%' }}>
                        SERIE
                      </TableHead>
                      <TableHead className="hidden md:table-cell font-bold text-primary-foreground text-center" style={{ width: '12.5%' }}>
                        INVIMA
                      </TableHead>
                      <TableHead className="font-bold text-primary-foreground text-center" style={{ width: '15%' }}>
                        RIESGO
                      </TableHead>
                      <TableHead className="font-bold text-primary-foreground text-center" style={{ width: '7.5%' }}>
                        ESTADO
                      </TableHead>
                      <TableHead className="text-center font-bold text-primary-foreground rounded-tr-lg" style={{ width: '7.5%' }}>
                        ACCIONES
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>{renderTableRows(paginatedEquipment)}</TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
                <div>
                  {filteredEquipment.length} de {equipmentList.length} equipo(s) en total.
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span>Página</span>
                    <Input
                        type="number"
                        value={pageInput}
                        onChange={handlePageInputChange}
                        onKeyDown={handlePageInputSubmit}
                        className="h-8 w-14 text-center"
                        min="1"
                        max={totalPages}
                    />
                    <span>de {totalPages}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(prev + 1, totalPages)
                        )
                      }
                      disabled={currentPage === totalPages}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              </div>
            </CardFooter>
          </Card>
        </main>
      </div>
    </div>
  );
}
