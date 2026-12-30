import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
export function AdminLoadError({ retry }: { retry: () => void }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertCircle aria-hidden="true" />
      <AlertTitle>Não foi possível carregar o conteúdo</AlertTitle>
      <AlertDescription>
        <p>
          Confira sua conexão e tente novamente. A edição está bloqueada para proteger os dados
          existentes.
        </p>
        <Button variant="outline" onClick={retry} className="mt-3">
          <RefreshCw aria-hidden="true" />
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>
  );
}
