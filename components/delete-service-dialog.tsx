"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { deleteService } from "@/app/actions";
import { Button } from "./ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";

type ServiceDeleteDialogProps = {
  service: {
    id: string;
    name: string;
  };
};

export default function DeleteServiceDialog({
  service,
}: ServiceDeleteDialogProps) {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleDelete = async () => {
    if (submitting) return;

    setSubmitting(true);
    const result = await deleteService(service.id);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Service kon niet worden verwijderd.");
      return;
    }

    toast.success("Service verwijderd");
    mutate("/api/services");
    setOpen(false);
    router.refresh();
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="gap-2"
          disabled={submitting}
        >
          <Trash2Icon className="h-3.5 w-3.5" />
          Verwijderen
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="default">
        <AlertDialogHeader>
          <AlertDialogTitle>Service verwijderen</AlertDialogTitle>
          <AlertDialogDescription>
            Weet je zeker dat je <strong>{service.name}</strong> wilt
            verwijderen?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={submitting}>Annuleren</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleDelete}
            disabled={submitting}
          >
            {submitting ? "Verwijderen..." : "Definitief verwijderen"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
