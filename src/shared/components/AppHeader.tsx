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
      className="fixed top-0 left-0 right-0 z-30 max-w-md mx-auto bg-cream px-3 py-2"
      aria-label="Barra superior"
    >
      <div className="flex h-11 items-center justify-between rounded-full border border-line bg-white px-4">
        <div className="flex items-center gap-2">
          <BrandMark size={22} />
        </div>
        <button
          type="button"
          onClick={() => navigate("/profile")}
          aria-label={`Abrir perfil de ${user?.name ?? "usuario"}`}
          title={user?.name ?? "Perfil"}
          className="w-9 h-9 rounded-full grid place-items-center font-display font-semibold text-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          style={{
            background: "var(--color-violet-soft)",
            color: "var(--color-purple)",
          }}
        >
          {initials}
        </button>
      </div>
    </header>
  );
}
