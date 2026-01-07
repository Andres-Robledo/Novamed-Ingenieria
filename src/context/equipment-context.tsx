'use client';

import { createContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { MOCK_EQUIPMENT } from '@/app/(dashboard)/inventory/data';

export type Equipment = {
    id: string;
    name: string;
    model: string;
    manufacturer: string;
    serial: string;
    location: string;
    status: 'Activo' | 'Fuera de Servicio' | 'Dado de baja';
    installationDate: string;
    invima: string;
    risk: 'I' | 'IIa' | 'IIb' | 'III';
    imageUrl: string;
    imageZoom?: number;
};

type EquipmentContextType = {
  equipmentList: Equipment[];
  updateEquipment: (id: string, updatedEquipment: Equipment) => void;
  isLoading: boolean;
};

export const EquipmentContext = createContext<EquipmentContextType>({
  equipmentList: [],
  updateEquipment: () => {},
  isLoading: true,
});

export function EquipmentProvider({ children }: { children: ReactNode }) {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem('equipment-list');
      if (item) {
        setEquipmentList(JSON.parse(item));
      } else {
        // If nothing in localStorage, initialize with mock data
        setEquipmentList(MOCK_EQUIPMENT);
        window.localStorage.setItem('equipment-list', JSON.stringify(MOCK_EQUIPMENT));
      }
    } catch (error) {
      console.error('Failed to load equipment list from localStorage', error);
      setEquipmentList(MOCK_EQUIPMENT);
    } finally {
        setIsLoading(false);
    }
  }, []);
  
  const updateEquipment = useCallback((id: string, updatedEquipment: Equipment) => {
    setEquipmentList(prevList => {
      const newList = prevList.map(item => 
        item.id === id ? updatedEquipment : item
      );
      try {
        window.localStorage.setItem('equipment-list', JSON.stringify(newList));
      } catch (error) {
        console.error('Failed to save equipment list to localStorage', error);
      }
      return newList;
    });
  }, []);


  const value = { equipmentList, updateEquipment, isLoading };

  return (
    <EquipmentContext.Provider value={value}>
      {children}
    </EquipmentContext.Provider>
  );
}
