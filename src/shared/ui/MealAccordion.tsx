import { useState } from "react";
import { ChevronDown, Trash2, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { DiaryEntry } from "@/shared/types";

type MealItem = DiaryEntry & { backendId: number };

interface MealAccordionProps {
  emoji: string;
  title: string;
  kcalGoal: number;
  items: MealItem[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

function entryMacroLine(item: MealItem): string {
  const parts: string[] = [];
  if (item.macros.kcal) parts.push(`${Math.round(item.macros.kcal)} kcal`);
  if (item.macros.protein) parts.push(`P ${item.macros.protein}g`);
  if (item.macros.carbs) parts.push(`C ${item.macros.carbs}g`);
  return parts.join(" · ");
}

export function MealAccordion({
  emoji,
  title,
  kcalGoal,
  items,
  onAdd,
  onRemove,
}: MealAccordionProps) {
  const [open, setOpen] = useState(items.length > 0);
  const totalKcal = items.reduce((sum, x) => sum + x.macros.kcal, 0);
  const panelId = `meal-${title.toLowerCase()}-panel`;
  const buttonId = `meal-${title.toLowerCase()}-btn`;

  return (
    <section
      className="bg-white rounded-[24px] border-hairline overflow-hidden"
      aria-labelledby={buttonId}
    >
      <button
        id={buttonId}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="w-full bg-transparent border-none cursor-pointer px-4 py-[14px] flex items-center gap-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet"
      >
        <span aria-hidden="true" className="text-[18px] leading-none">
          {emoji}
        </span>
        <span className="flex-1 text-left font-display font-semibold text-display-sm text-text">
          {title}
        </span>
        <span
          className="font-sans text-caption text-muted"
          aria-label={`${Math.round(totalKcal)} de ${kcalGoal} kcal consumidas`}
        >
          {Math.round(totalKcal)}/{kcalGoal} kcal
        </span>
        <ChevronDown
          size={16}
          color="var(--color-muted)"
          strokeWidth={1.8}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div id={panelId} role="region" className="border-t-hairline px-4 pb-3">
          {items.length === 0 ? (
            <p className="py-[10px] font-sans text-body-sm text-muted m-0">
              Sin registros todavía
            </p>
          ) : (
            <ul className="p-0 m-0 list-none">
              {items.map((item, index) => {
                const macroLine = entryMacroLine(item);
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-[10px] py-2",
                      index < items.length - 1 && "border-b-hairline",
                    )}
                  >
                    <div
                      className="w-2 h-2 rounded-full bg-ok shrink-0"
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-medium text-body-sm text-text m-0 truncate">
                        {item.name}
                      </p>
                      {macroLine && (
                        <p className="font-sans text-caption text-muted m-0">
                          {macroLine}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                      aria-label={`Eliminar ${item.name}`}
                    >
                      <Trash2
                        size={16}
                        color="var(--color-muted)"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <button
            type="button"
            onClick={onAdd}
            aria-label={`Agregar alimento a ${title}`}
            className="flex items-center gap-1.5 pt-2 font-sans font-semibold text-body-sm text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          >
            <Plus
              size={14}
              color="var(--color-violet)"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span aria-hidden="true">Agregar alimento</span>
          </button>
        </div>
      )}
    </section>
  );
}
