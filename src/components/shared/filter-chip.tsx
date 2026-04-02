import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterChipProps {
  label: string;
  active?: boolean;
  onClick: () => void;
}

export const FilterChip = ({ label, active, onClick }: FilterChipProps) => (
  <Button
    type="button"
    variant={active ? "default" : "secondary"}
    size="sm"
    className={cn("rounded-full px-3", active && "shadow-[0_12px_22px_rgba(0,0,0,0.18)]")}
    onClick={onClick}
  >
    {label}
  </Button>
);
