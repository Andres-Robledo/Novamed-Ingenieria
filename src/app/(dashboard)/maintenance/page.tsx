'use client';

import * as React from 'react';
import {
  File,
  PlusCircle,
  Search,
  Check,
  ListFilter,
  CalendarCheck,
  CalendarClock,
  CalendarX,
} from 'lucide-react';
import * as xlsx from 'xlsx';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const statusConfig = {
  'A tiempo': {
    icon: CalendarCheck,
    color: 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300',
    label: 'A tiempo',
  },
  'Próximo a vencer': {
    icon: CalendarClock,
    color:
      'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300',
    label: 'Próximo a vencer',
  },
  Vencido: {
    icon: CalendarX,
    color: 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300',
    label: 'Vencido',
  },
} as const;

type MaintenanceStatus = keyof typeof statusConfig;

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const MOCK_SCHEDULE = [
  {
    equipmentId: 'EQP-001',
    equipmentName: 'Desfibrilador',
    manufacturer: 'Philips',
    model: 'HeartStart XL+',
    serial: 'DE451A2Z3',
    status: 'A tiempo' as MaintenanceStatus,
    maintenance: [true, false, false, false, false, true, false, false, false, false, false, false],
  },
  {
    equipmentId: 'EQP-002',
    equipmentName: 'Ventilador',
    manufacturer: 'Medtronic',
    model: 'Puritan Bennett 980',
    serial: 'PB980B3Y4',
    status: 'Próximo a vencer' as MaintenanceStatus,
    maintenance: [false, true, false, false, false, false, false, false, false, false, false, false],
  },
  {
    equipmentId: 'EQP-004',
    equipmentName: 'Máquina de ECG',
    manufacturer: 'GE Healthcare',
    model: 'MAC 5500 HD',
    serial: 'MAC55D5W6',
    status: 'Vencido' as MaintenanceStatus,
    maintenance: [false, false, false, false, true, false, false, false, false, false, false, false],
  },
  {
    equipmentId: 'EQP-006',
    equipmentName: 'Máquina de Anestesia',
    manufacturer: 'GE Healthcare',
    model: 'Aisys CS2',
    serial: 'AC2F7U8',
    status: 'A tiempo' as MaintenanceStatus,
    maintenance: [false, false, true, false, false, false, false, true, false, false, false, false],
  },
  {
    equipmentId: 'EQP-007',
    equipmentName: 'Monitor de Signos Vitales',
    manufacturer: 'Philips',
    model: 'IntelliVue MX700',
    serial: 'MX700G7H8',
    status: 'A tiempo' as MaintenanceStatus,
    maintenance: [false, false, false, false, false, false, false, false, false, true, false, false],
  },
   {
    equipmentId: 'EQP-013',
    equipmentName: 'Tomógrafo Computarizado',
    manufacturer: 'Siemens Healthineers',
    model: 'Somatom go.Up',
    serial: 'SGOUP4Q5R6',
    status: 'Vencido' as MaintenanceStatus,
    maintenance: [true, false, false, false, false, false, false, false, false, false, false, false],
  },
];

export default function MaintenancePage() {
  const [schedule, setSchedule] = React.useState(MOCK_SCHEDULE);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filters, setFilters] = React.useState({
    status: '',
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageInput, setPageInput] = React.useState(currentPage.toString());
  const itemsPerPage = 10;

  React.useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);

  const handleFilterChange = (
    filterName: keyof typeof filters,
    value: string
  ) => {
    const new_value = value === 'all' ? '' : value;
    setFilters((prev) => ({ ...prev, [filterName]: new_value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  const filteredBySearch = schedule.filter((item) =>
    item.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.serial.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const availableStatuses = [...new Set(filteredBySearch.map(item => item.status))];
  const filteredByStatus = filters.status
    ? filteredBySearch.filter((item) => item.status === filters.status)
    : filteredBySearch;

  const filteredSchedule = filteredByStatus;

  const totalPages = Math.ceil(filteredSchedule.length / itemsPerPage);
  const paginatedSchedule = filteredSchedule.slice(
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
    const worksheet = xlsx.utils.json_to_sheet(filteredSchedule);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Cronograma');
    xlsx.writeFile(workbook, 'cronograma_mantenimiento.csv');
  };

  const renderTableRows = (data: typeof MOCK_SCHEDULE) => {
    if (data.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={17} className="h-24 text-center">
            No se encontraron resultados.
          </TableCell>
        </TableRow>
      );
    }
    return data.map((item) => {
      const StatusIcon =
        statusConfig[item.status as keyof typeof statusConfig]?.icon || 'span';
      const statusColor =
        statusConfig[item.status as keyof typeof statusConfig]?.color || '';
      const statusLabel =
        statusConfig[item.status as keyof typeof statusConfig]?.label ||
        item.status;

      return (
        <TableRow key={item.equipmentId}>
          <TableCell className="font-medium text-center">
            {item.equipmentName}
          </TableCell>
          <TableCell className="hidden md:table-cell text-center">
            {item.manufacturer}
          </TableCell>
          <TableCell className="hidden md:table-cell text-center">
            {item.model}
          </TableCell>
          <TableCell className="text-center">{item.serial}</TableCell>
          <TableCell className="text-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={`flex items-center justify-center`}>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${statusColor}`}
                    >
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
          {item.maintenance.map((done, index) => (
            <TableCell key={index} className="text-center">
                <div className="flex justify-center items-center">
                  {done ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                        <Check className="h-4 w-4 text-white" />
                    </div>
                  ) : (
                    <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700" />
                  )}
                </div>
            </TableCell>
          ))}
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
                CRONOGRAMA DE MANTENIMIENTO
              </h2>
              <p className="text-muted-foreground">
                Planifica y gestiona las tareas de mantenimiento preventivo.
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
                  <Button variant="outline" size="sm" className="h-9 gap-1">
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
                    <Select
                      value={filters.status}
                      onValueChange={(value) =>
                        handleFilterChange('status', value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Estado..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos los Estados</SelectItem>
                        {availableStatuses.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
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
              >
                <File className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-rap">
                  Exportar
                </span>
              </Button>
              <Button size="sm" className="h-9 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Programar Tarea
                </span>
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="relative w-full overflow-auto">
                <Table className="w-full min-w-[1200px]" style={{ tableLayout: 'fixed' }}>
                  <TableHeader>
                    <TableRow className="bg-primary hover:bg-primary/90">
                      <TableHead
                        className="font-bold text-primary-foreground text-center rounded-tl-lg"
                        style={{ width: '15%' }}
                      >
                        EQUIPO
                      </TableHead>
                      <TableHead
                        className="hidden md:table-cell font-bold text-primary-foreground text-center"
                        style={{ width: '12%' }}
                      >
                        MARCA
                      </TableHead>
                      <TableHead
                        className="hidden md:table-cell font-bold text-primary-foreground text-center"
                        style={{ width: '12%' }}
                      >
                        MODELO
                      </TableHead>
                       <TableHead
                        className="font-bold text-primary-foreground text-center"
                        style={{ width: '11%' }}
                      >
                        SERIE
                      </TableHead>
                      <TableHead
                        className="font-bold text-primary-foreground text-center"
                        style={{ width: '10%' }}
                      >
                        ESTADO
                      </TableHead>
                      {months.map(month => (
                        <TableHead key={month} className="font-bold text-primary-foreground text-center" style={{ width: '4.16%' }}>
                            {month.toUpperCase()}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>{renderTableRows(paginatedSchedule)}</TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
                <div>
                  {filteredSchedule.length} de {schedule.length} tareas en
                  total.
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
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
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
