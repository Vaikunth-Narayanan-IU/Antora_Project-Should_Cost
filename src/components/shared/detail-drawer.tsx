import type { ReactNode } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface DetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export const DetailDrawer = ({ open, onOpenChange, children }: DetailDrawerProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent side="right">{children}</DialogContent>
  </Dialog>
);
