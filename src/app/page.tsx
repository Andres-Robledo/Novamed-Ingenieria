'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useContext, useState } from 'react';
import { useRouter } from 'next/navigation';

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
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { CompanyContext } from '@/context/company-context';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { companyName } = useContext(CompanyContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  const handleLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (email === 'novamedingenieria@gmail.com' && password === '123456') {
      router.push('/dashboard');
    } else {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      toast({
        variant: 'destructive',
        title: 'Error de inicio de sesión',
        description: 'El correo electrónico o la contraseña son incorrectos.',
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      <div className="flex flex-1 items-center justify-center bg-background p-4">
        <Card className={cn("mx-auto w-full max-w-sm", isShaking && "animate-shake")}>
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="relative flex h-24 w-64 items-center justify-center rounded-md bg-card">
                <Image
                  src="/logo-novamed.png"
                  alt={`Logo de ${companyName ?? 'Novamed Ingeniería'}`}
                  width={256}
                  height={96}
                  className="object-contain rounded-md"
                  priority
                />
              </div>
            </div>

            <CardTitle className="text-2xl font-bold">Bienvenido</CardTitle>
            <CardDescription>
              Ingresa tu correo para iniciar sesión en tu cuenta
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Contraseña</Label>
                  <Link
                    href="#"
                    className="ml-auto inline-block text-sm underline"
                    prefetch={false}
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                onClick={handleLogin}
              >
                Iniciar Sesión
              </Button>

              <Button variant="outline" className="w-full">
                Iniciar Sesión con Google
              </Button>
            </form>

            <div className="mt-4 text-center text-sm">
              ¿No tienes una cuenta?{' '}
              <Link href="#" className="underline" prefetch={false}>
                Regístrate
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
