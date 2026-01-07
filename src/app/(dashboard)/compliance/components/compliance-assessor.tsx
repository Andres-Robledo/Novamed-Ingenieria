'use client';

import { useState } from 'react';
import { AlertTriangle, Bot, CheckCircle2, Loader2 } from 'lucide-react';

import { suggestComplianceActions } from '@/app/actions/compliance';
import type { SuggestComplianceActionsOutput } from '@/ai/flows/suggest-compliance-actions';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function ComplianceAssessor() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SuggestComplianceActionsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleComplianceCheck = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await suggestComplianceActions();
      setResult(res);
    } catch (e: any) {
      setError(e.message || 'Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="min-h-[400px]">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Evaluación de Cumplimiento con IA</CardTitle>
            <CardDescription>
              Analiza los datos de equipos y mantenimiento contra los requisitos de la Resolución 3100.
            </CardDescription>
          </div>
          <Button onClick={handleComplianceCheck} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Bot className="mr-2 h-4 w-4" />
            )}
            Ejecutar Evaluación con IA
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="flex items-center justify-center p-10 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-4 text-lg">Analizando datos de cumplimiento...</span>
          </div>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {result && (
          <div className="grid gap-6">
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>Evaluación de Cumplimiento Completa</AlertTitle>
              <AlertDescription>
                {result.complianceAssessment}
              </AlertDescription>
            </Alert>

            <div>
              <h3 className="mb-2 text-lg font-semibold">Acciones Correctivas Sugeridas</h3>
              <div
                className="prose prose-sm max-w-none text-sm text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: result.suggestedActions.replace(/\n/g, '<br />') }}
              />
            </div>
          </div>
        )}
        {!loading && !result && !error && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-10 text-center">
                <Bot className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Listo para evaluar el cumplimiento</h3>
                <p className="mt-1 text-sm text-muted-foreground">Haz clic en el botón para iniciar el análisis con IA.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
