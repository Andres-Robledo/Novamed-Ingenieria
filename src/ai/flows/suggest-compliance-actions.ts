'use server';

/**
 * @fileOverview Un agente de IA para evaluación y sugerencia de cumplimiento.
 *
 * - suggestComplianceActions - Una función que maneja el proceso de sugerencia de cumplimiento.
 * - SuggestComplianceActionsInput - El tipo de entrada para la función suggestComplianceActions.
 * - SuggestComplianceActionsOutput - El tipo de retorno para la función suggestComplianceActions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestComplianceActionsInputSchema = z.object({
  equipmentData: z.string().describe('Los datos del equipo, incluyendo detalles como fabricante, modelo, número de serie, ubicación y estado.'),
  maintenanceRecords: z.string().describe('Los registros de mantenimiento para cada equipo, incluyendo fechas de vencimiento, personal asignado y listas de tareas.'),
  resolution3100Requirements: z.string().describe('Los requisitos de la Resolución 3100 de 2009 en Colombia.'),
});
export type SuggestComplianceActionsInput = z.infer<typeof SuggestComplianceActionsInputSchema>;

const SuggestComplianceActionsOutputSchema = z.object({
  complianceAssessment: z.string().describe('Una evaluación del estado de cumplimiento actual basada en los datos proporcionados.'),
  suggestedActions: z.string().describe('Una lista de acciones correctivas sugeridas para asegurar el cumplimiento con la Resolución 3100.'),
});
export type SuggestComplianceActionsOutput = z.infer<typeof SuggestComplianceActionsOutputSchema>;

export async function suggestComplianceActions(input: SuggestComplianceActionsInput): Promise<SuggestComplianceActionsOutput> {
  return suggestComplianceActionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestComplianceActionsPrompt',
  input: {schema: SuggestComplianceActionsInputSchema},
  output: {schema: SuggestComplianceActionsOutputSchema},
  prompt: `Eres un experto oficial de cumplimiento especializado en la Resolución 3100 de 2009 en Colombia.

Analizarás los datos de equipos y registros de mantenimiento proporcionados, los compararás con los requisitos de la Resolución 3100 y sugerirás acciones correctivas para garantizar el cumplimiento.

Considera lo siguiente:

Datos del Equipo: {{{equipmentData}}}
Registros de Mantenimiento: {{{maintenanceRecords}}}
Requisitos de la Resolución 3100: {{{resolution3100Requirements}}}

Basado en esta información, proporciona una evaluación de cumplimiento y una lista de acciones correctivas sugeridas.
`,
});

const suggestComplianceActionsFlow = ai.defineFlow(
  {
    name: 'suggestComplianceActionsFlow',
    inputSchema: SuggestComplianceActionsInputSchema,
    outputSchema: SuggestComplianceActionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
