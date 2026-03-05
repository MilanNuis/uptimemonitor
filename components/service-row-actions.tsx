"use client";

import type { FormEventHandler } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PenIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { deleteService, updateService } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/alert-dialog";

type ServiceRowActionsProps = {
  service: {
    id: string;
    name: string;
    url: string;
    description: string | null;
    interval: number;
  };
};

export default function ServiceRowActions({ service }: ServiceRowActionsProps) {
  const router = useRouter();
  const { mutate } = useSWRConfig();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submittingDelete, setSubmittingDelete] = useState(false);
  const [interval, setInterval] = useState(String(service.interval));

  const handleEditSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (submittingEdit) return;

    setSubmittingEdit(true);
    const formData = new FormData(event.currentTarget);
    formData.set("id", service.id);
    formData.set("interval", interval);

    const result = await updateService(formData);
    setSubmittingEdit(false);

    if (!result.success) {
      toast.error(result.error ?? "Service kon niet worden bijgewerkt.");
      return;
    }

    toast.success("Service bijgewerkt");
    mutate("/api/services");
    setEditOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (submittingDelete) return;

    setSubmittingDelete(true);
    const result = await deleteService(service.id);
    setSubmittingDelete(false);

    if (!result.success) {
      toast.error(result.error ?? "Service kon niet worden verwijderd.");
      return;
    }

    toast.success("Service verwijderd");
    mutate("/api/services");
    setDeleteOpen(false);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <PenIcon className="h-3.5 w-3.5" />
            Bewerken
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Service bewerken</DialogTitle>
            <DialogDescription>
              Werk de gegevens van deze service bij.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`name-${service.id}`}>Naam</Label>
              <Input
                id={`name-${service.id}`}
                name="name"
                defaultValue={service.name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`url-${service.id}`}>URL</Label>
              <Input
                id={`url-${service.id}`}
                name="url"
                type="url"
                defaultValue={service.url}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`description-${service.id}`}>Beschrijving</Label>
              <Textarea
                id={`description-${service.id}`}
                name="description"
                defaultValue={service.description ?? ""}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`interval-${service.id}`}>Interval</Label>
              <Select value={interval} onValueChange={setInterval}>
                <SelectTrigger id={`interval-${service.id}`}>
                  <SelectValue placeholder="Kies interval" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 minuut</SelectItem>
                  <SelectItem value="5">5 minuten</SelectItem>
                  <SelectItem value="15">15 minuten</SelectItem>
                  <SelectItem value="30">30 minuten</SelectItem>
                  <SelectItem value="60">60 minuten</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <input type="hidden" name="interval" value={interval} />
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submittingEdit}
                >
                  Annuleren
                </Button>
              </DialogClose>
              <Button type="submit" disabled={submittingEdit}>
                {submittingEdit ? "Opslaan..." : "Opslaan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="gap-2"
            disabled={submittingDelete}
          >
            <Trash2Icon className="h-3.5 w-3.5" />
            Verwijderen
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Service verwijderen</AlertDialogTitle>
            <AlertDialogDescription>
              Weet je zeker dat je <strong>{service.name}</strong> wilt
              verwijderen?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submittingDelete}>
              Annuleren
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={submittingDelete}
            >
              {submittingDelete ? "Verwijderen..." : "Definitief verwijderen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
