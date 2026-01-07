'use client';

import { notFound, useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft } from 'lucide-react';
import { useState, useRef, useEffect, useContext } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '@/components/ui/slider';
import { EquipmentContext } from '@/context/equipment-context';
import type { Equipment } from '@/context/equipment-context';


export default function EquipmentEditPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { equipmentList, updateEquipment, isLoading: isEquipmentLoading } = useContext(EquipmentContext);
  
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEquipmentLoading) {
      const equipmentData = equipmentList.find((e) => e.id === params.id);
      if (equipmentData) {
          setEquipment(equipmentData);
          setImagePreview(equipmentData.imageUrl);
          setIsLoading(false);
      } else {
          notFound();
      }
    }
  }, [params.id, equipmentList, isEquipmentLoading]);


  if (isLoading || isEquipmentLoading || !equipment) {
    return <div>Cargando...</div>;
  }


  const handleCancel = () => {
    router.back();
  };
  
  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (equipment) {
        updateEquipment(equipment.id, equipment);
        toast({
            title: "¡Guardado!",
            description: `Los cambios para ${equipment.name} han sido guardados.`
        });
        router.push(`/inventory/${equipment.id}`);
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setEquipment(prev => prev ? { ...prev, [id]: value } : null);
  };
  
   const handleSelectChange = (id: string, value: string) => {
    setEquipment(prev => prev ? { ...prev, [id]: value } : null);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setEquipment(prev => prev ? { ...prev, imageUrl: result } : null);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleZoomChange = (value: number[]) => {
      setEquipment(prev => prev ? {...prev, imageZoom: value[0]} : null);
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon" className="h-7 w-7">
          <Link href={`/inventory/${equipment.id}`}>
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Atrás</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Editar Equipo: {equipment.name}
        </h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Información del Equipo</CardTitle>
          <CardDescription>
            Actualiza los detalles del equipo. Haz clic en guardar cuando hayas terminado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-6" onSubmit={handleSave}>
            <div className="grid gap-6 md:grid-cols-3">
                 <div className="col-span-1 grid gap-3">
                    <Label>Imagen del Equipo</Label>
                    <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                        {imagePreview && (
                            <Image 
                                src={imagePreview}
                                alt={`Imagen de ${equipment.name}`}
                                fill
                                className="object-contain"
                                style={{ transform: `scale(${equipment.imageZoom || 1})`}}
                            />
                        )}
                    </div>
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="hidden"
                        accept="image/png, image/jpeg, image/gif"
                    />
                    <Button type="button" variant="outline" className="w-full" onClick={handleUploadClick}>
                        Cambiar Imagen
                    </Button>
                     <div className="grid gap-2">
                        <Label htmlFor="zoom">Zoom de la Imagen</Label>
                        <Slider
                            id="zoom"
                            min={0.5}
                            max={3}
                            step={0.1}
                            value={[equipment.imageZoom || 1]}
                            onValueChange={handleZoomChange}
                        />
                    </div>
                </div>
                <div className="col-span-2 grid gap-6">
                    <div className="grid gap-4 grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="status">Estado</Label>
                            <Select value={equipment.status} onValueChange={(value) => handleSelectChange('status', value)}>
                                <SelectTrigger id="status">
                                    <SelectValue placeholder="Seleccionar estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Activo">Activo</SelectItem>
                                    <SelectItem value="Fuera de Servicio">Fuera de Servicio</SelectItem>
                                    <SelectItem value="Dado de baja">Dado de baja</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="installationDate">Fecha de Instalación</Label>
                            <Input id="installationDate" type="date" value={equipment.installationDate} onChange={handleInputChange} />
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="description">Descripción y Uso</Label>
                        <Textarea 
                            id="description" 
                            defaultValue={`El ${equipment.name} ${equipment.model} es un dispositivo médico avanzado utilizado para la monitorización continua de signos vitales en pacientes críticos. Su principal aplicación es en Unidades de Cuidados Intensivos y salas de emergencia.`}
                            onChange={handleInputChange}
                            rows={10}
                        />
                    </div>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Nombre del Equipo</Label>
                <Input id="name" value={equipment.name} onChange={handleInputChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="manufacturer">Marca</Label>
                <Input id="manufacturer" value={equipment.manufacturer} onChange={handleInputChange} />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="model">Modelo</Label>
                <Input id="model" value={equipment.model} onChange={handleInputChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="serial">Serie</Label>
                <Input id="serial" value={equipment.serial} onChange={handleInputChange} />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="location">Ubicación</Label>
                    <Input id="location" value={equipment.location} onChange={handleInputChange}/>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="invima">Registro Sanitario (INVIMA)</Label>
                    <Input id="invima" value={equipment.invima} onChange={handleInputChange} />
                </div>
            </div>
             <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="risk">Clasificación de Riesgo</Label>
                    <Select value={equipment.risk} onValueChange={(value) => handleSelectChange('risk', value)}>
                        <SelectTrigger id="risk">
                            <SelectValue placeholder="Seleccionar riesgo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="I">Clase I – Riesgo Bajo</SelectItem>
                            <SelectItem value="IIa">Clase IIA – Riesgo Moderado</SelectItem>
                            <SelectItem value="IIb">Clase IIB – Riesgo Alto</SelectItem>
                            <SelectItem value="III">Clase III – Riesgo Muy Alto</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
             </div>
            
            <div className="flex items-center justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button type="submit">Guardar Cambios</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
