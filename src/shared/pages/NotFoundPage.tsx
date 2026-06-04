import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui";
import { usePageTitle } from "@/shared/lib/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("No encontrado");
  const navigate = useNavigate();

  return (
    <div className="screen min-h-dvh flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-display font-semibold text-display-lg text-deep m-0">
        404
      </p>
      <p className="font-sans text-body-md text-muted m-0">
        La página que buscas no existe o fue movida.
      </p>
      <Button onClick={() => navigate("/")} fullWidth={false}>
        Volver al inicio
      </Button>
    </div>
  );
}
