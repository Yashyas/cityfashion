"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LogoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  isSigningOut: boolean;
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isSigningOut,
}: LogoutConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSigningOut) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Sign out</DialogTitle>
          <DialogDescription>
            Are you sure you want to logout?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:justify-end">
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full sm:w-auto"
                disabled={isSigningOut}
              />
            }
          >
            Cancel
          </DialogClose>
          <Button
            type="button"
            className="h-11 w-full sm:w-auto"
            onClick={onConfirm}
            disabled={isSigningOut}
          >
            <LogOut aria-hidden="true" />
            {isSigningOut ? "Signing out…" : "Yes, Logout"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

