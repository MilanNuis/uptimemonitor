"use client";
import type { FormEventHandler } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import {
  DialogClose,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { addService } from "@/app/actions";
import { toast } from "sonner";
import { useSWRConfig } from "swr";

export default function AddServiceDialog() {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [interval, setInterval] = useState("5");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [headers, setHeaders] = useState<{ name: string; value: string }[]>([]);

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
    formData.set("interval", interval);
    formData.set("headers", JSON.stringify(headers.filter(h => h.name.trim() !== "")));

    const result = await addService(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Kon service niet toevoegen.");
      return;
    }

    toast.success("Service toegevoegd");
    mutate("/api/services");

    setInterval("5");
    setHeaders([]);
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 bg-blue-600 text-white hover:bg-blue-500 border-none"
        >
          <PlusIcon className="w-4 h-4" />
          Add Service
        </Button>
      </DialogTrigger>
      <DialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">Add Service</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-zinc-400">
          Voeg een nieuwe service toe aan je dashboard.
        </DialogDescription>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-zinc-200">
              Name
            </Label>
            <Input
              type="text"
              id="name"
              name="name"
              placeholder="API Gateway"
              required
              className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="url" className="text-zinc-200">
              URL
            </Label>
            <Input
              type="url"
              id="url"
              name="url"
              placeholder="https://example.com/health"
              required
              className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-zinc-200">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Optional notes about this service"
              className="resize-none border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="interval" className="text-zinc-200">
              Interval
            </Label>
            <Select value={interval} onValueChange={setInterval}>
              <SelectTrigger
                id="interval"
                className="border-zinc-800 bg-zinc-900 text-zinc-100"
              >
                <SelectValue placeholder="Select an interval" />
              </SelectTrigger>
              <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                <SelectItem value="1">1 minute</SelectItem>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">60 minutes</SelectItem>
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
                Add Header
              </Button>
            </div>
            <div className="space-y-2">
              {headers.map((header, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Name"
                    value={header.name}
                    onChange={(e) => updateHeader(index, "name", e.target.value)}
                    className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  />
                  <Input
                    placeholder="Value"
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
                <p className="text-xs text-zinc-500 italic">No custom headers added.</p>
              )}
            </div>
          </div>

          <input type="hidden" name="interval" value={interval} />
          <input type="hidden" name="headers" value={JSON.stringify(headers)} />
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="bg-red-500 hover:bg-red-600 border-none hover:text-white"
                disabled={submitting}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant="default"
              className="bg-blue-600 text-white hover:bg-blue-500"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Add Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
