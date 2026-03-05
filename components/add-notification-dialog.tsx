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
import { PlusIcon } from "lucide-react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { addNotification } from "@/app/actions";
import { toast } from "sonner";
import { useSWRConfig } from "swr";

export default function AddNotificationDialog() {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    const formData = new FormData(event.currentTarget);

    const result = await addNotification(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Kon melding niet toevoegen.");
      return;
    }

    toast.success("Melding toegevoegd");
    mutate("notifications:all");
    mutate("notifications:active");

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
          Add Notification
        </Button>
      </DialogTrigger>
      <DialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">Add Notification</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-zinc-400">
          Voeg een nieuwe melding toe voor de homepage.
        </DialogDescription>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-zinc-200">
              Titel
            </Label>
            <Input
              type="text"
              id="title"
              name="title"
              placeholder="Onderhoud gepland"
              required
              className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message" className="text-zinc-200">
              Bericht
            </Label>
            <Textarea
              id="message"
              name="message"
              rows={4}
              placeholder="We voeren onderhoud uit op..."
              required
              className="resize-none border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-zinc-200">
                Startdatum
              </Label>
              <Input
                type="datetime-local"
                id="startDate"
                name="startDate"
                required
                className="border-zinc-800 bg-zinc-900 text-zinc-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-zinc-200">
                Einddatum
              </Label>
              <Input
                type="datetime-local"
                id="endDate"
                name="endDate"
                required
                className="border-zinc-800 bg-zinc-900 text-zinc-100"
              />
            </div>
          </div>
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
              {submitting ? "Saving..." : "Add Notification"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
