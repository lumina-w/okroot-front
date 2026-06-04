import { useNavigate } from "react-router-dom";

import { useAuthStore } from "@/features/auth/stores/auth";
import { BrandMark } from "@/shared/ui";

function initialsOf(name: string | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const initials = initialsOf(user?.name);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 bg-lavender border-b-hairline max-w-md mx-auto"
      aria-label="Barra superior"
    >
      <div className="flex justify-between items-center px-4 py-2 max-w-md mx-auto">
        <div className="flex items-center gap-2">
          <BrandMark size={40} />
          <span className="font-display font-bold text-[18px] text-deep tracking-[-0.01em]">
            Root
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate("/perfil")}
          aria-label={`Abrir perfil de ${user?.name ?? "usuario"}`}
          title={user?.name ?? "Perfil"}
          className="w-11 h-11 rounded-full grid place-items-center font-display font-semibold text-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          style={{
            background: "rgba(123,79,216,0.15)",
            color: "var(--color-violet)",
          }}
        >
          {initials}
        </button>
      </div>
    </header>
  );
}
