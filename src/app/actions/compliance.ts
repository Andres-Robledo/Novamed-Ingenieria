'use server';

import { suggestComplianceActions as suggestComplianceActionsFlow } from '@/ai/flows/suggest-compliance-actions';

const MOCK_DATA = {
    equipmentData: `
    - Desfibrilador HeartStart XL+ (SN: DE451A2Z3), Ubicación: Sala de emergencias, Estado: Activo
    - Ventilador Puritan Bennett 980 (SN: PB980B3Y4), Ubicación: UCI, Estado: Activo, Último mantenimiento: 2023-01-15
    - Ecógrafo LOGIQ E10 (SN: LE10C4X5), Ubicación: Radiología, Estado: En reparación
    - Electrocardiógrafo MAC 5500 HD (SN: MAC55D5W6), Ubicación: Cardiología, Estado: Activo, Último mantenimiento: 2022-11-30 (Vencido)
    `,
    maintenanceRecords: `
    - DE451A2Z3: Chequeo anual completado 2023-05-10. Próximo vencimiento: 2024-05-10.
    - PB980B3Y4: Servicio semestral completado 2023-01-15. Próximo vencimiento: 2023-07-15.
    - LE10C4X5: Mantenimiento correctivo iniciado 2023-06-20 por falla de sonda. Sin registro de mantenimiento preventivo para este año.
    - MAC55D5W6: Mantenimiento anual vencido el 2023-05-30. Actualmente vencido.
    `,
    resolution3100Requirements: `
    - Todos los equipos deben tener un plan de gestión del ciclo de vida.
    - El mantenimiento preventivo debe realizarse de acuerdo con las especificaciones del fabricante y estar documentado.
    - Todos los equipos deben estar correctamente etiquetados con un ID interno, número de serie y ubicación.
    - Los registros de mantenimiento deben estar disponibles para cada dispositivo.
    - Los equipos dados de baja deben seguir un procedimiento de disposición documentado.
    `,
};


export async function suggestComplianceActions() {
    try {
        const result = await suggestComplianceActionsFlow(MOCK_DATA);
        return result;
    } catch (error) {
        console.error("Error en la acción del servidor suggestComplianceActions:", error);
        throw new Error("No se pudieron obtener las sugerencias de cumplimiento de la IA.");
    }
}
