"use client";

import type { FormEventHandler } from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PenIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { updateService } from "@/app/actions";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type ServiceDialogProps = {
  service: {
    id: string;
    name: string;
    url: string;
    description: string | null;
    interval: number;
    headers?: any;
  };
};

export default function EditServiceDialog({ service }: ServiceDialogProps) {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [interval, setInterval] = useState(String(service.interval));
  const [headers, setHeaders] = useState<{ name: string; value: string }[]>([]);

  useEffect(() => {
    if (open) {
      setInterval(String(service.interval));
      try {
        const parsedHeaders = typeof service.headers === 'string' 
          ? JSON.parse(service.headers) 
          : (service.headers || []);
        setHeaders(Array.isArray(parsedHeaders) ? parsedHeaders : []);
      } catch (e) {
        setHeaders([]);
      }
    }
  }, [open, service.interval, service.headers]);

  const addHeader = () => {
    setHeaders([...headers, { name: "", value: "" }]);
  };

  const removeHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const updateHeader = (index: number, field: "name" | "value", value: string) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    formData.set("id", service.id);
    formData.set("interval", interval);
    formData.set("headers", JSON.stringify(headers.filter(h => h.name.trim() !== "")));

    const result = await updateService(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Service kon niet worden bijgewerkt.");
      return;
    }

    toast.success("Service bijgewerkt");
    mutate("/api/services");
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setInterval(String(service.interval));
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <PenIcon className="h-3.5 w-3.5" />
          Bewerken
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Service bewerken</DialogTitle>
        </DialogHeader>
        <DialogDescription>Werk de gegevens van deze service bij.</DialogDescription>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`edit-name-${service.id}`}>Naam</Label>
            <Input
              id={`edit-name-${service.id}`}
              name="name"
              defaultValue={service.name}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`edit-url-${service.id}`}>URL</Label>
            <Input
              id={`edit-url-${service.id}`}
              name="url"
              type="url"
              defaultValue={service.url}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`edit-description-${service.id}`}>Beschrijving</Label>
            <Textarea
              id={`edit-description-${service.id}`}
              name="description"
              defaultValue={service.description ?? ""}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`edit-interval-${service.id}`}>Interval</Label>
            <Select value={interval} onValueChange={setInterval}>
              <SelectTrigger id={`edit-interval-${service.id}`}>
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

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-zinc-200">Headers</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addHeader}
                className="h-7 border-zinc-800 bg-zinc-900 text-xs hover:bg-zinc-800"
              >
                <PlusIcon className="mr-1 h-3 w-3" />
                Header toevoegen
              </Button>
            </div>
            <div className="space-y-2">
              {headers.map((header, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Naam"
                    value={header.name}
                    onChange={(e) => updateHeader(index, "name", e.target.value)}
                    className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  />
                  <Input
                    placeholder="Waarde"
                    value={header.value}
                    onChange={(e) => updateHeader(index, "value", e.target.value)}
                    className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeHeader(index)}
                    className="shrink-0 border-zinc-800 bg-zinc-900 hover:bg-red-900/20 hover:text-red-500"
                  >
                    <Trash2Icon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {headers.length === 0 && (
                <p className="text-xs text-zinc-500 italic">Geen aangepaste headers toegevoegd.</p>
              )}
            </div>
          </div>

          <input type="hidden" name="interval" value={interval} />
          <input type="hidden" name="headers" value={JSON.stringify(headers)} />
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={submitting}>
                Annuleren
              </Button>
            </DialogClose>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Opslaan..." : "Opslaan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
