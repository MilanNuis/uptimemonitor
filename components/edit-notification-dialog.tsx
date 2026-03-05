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
import { PenIcon } from "lucide-react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { updateNotification } from "@/app/actions";
import { toast } from "sonner";
import { useSWRConfig } from "swr";

type Notification = {
  id: string;
  title: string;
  message: string;
  startDate: Date | string;
  endDate: Date | string;
};

export default function EditNotificationDialog({ notification }: { notification: Notification }) {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Helper om Date naar datetime-local string te converteren (YYYY-MM-DDTHH:mm)
  const formatDateForInput = (date: Date | string) => {
    const d = new Date(date);
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    formData.set("id", notification.id);

    const result = await updateNotification(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Kon melding niet bijwerken.");
      return;
    }

    toast.success("Melding bijgewerkt");
    mutate("notifications:all");
    mutate("notifications:active");

    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <PenIcon className="h-3.5 w-3.5" />
          Bewerken
        </Button>
      </DialogTrigger>
      <DialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">Edit Notification</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-zinc-400">
          Werk de gegevens van deze melding bij.
        </DialogDescription>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`title-${notification.id}`} className="text-zinc-200">
              Titel
            </Label>
            <Input
              type="text"
              id={`title-${notification.id}`}
              name="title"
              defaultValue={notification.title}
              required
              className="border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`message-${notification.id}`} className="text-zinc-200">
              Bericht
            </Label>
            <Textarea
              id={`message-${notification.id}`}
              name="message"
              rows={4}
              defaultValue={notification.message}
              required
              className="resize-none border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`startDate-${notification.id}`} className="text-zinc-200">
                Startdatum
              </Label>
              <Input
                type="datetime-local"
                id={`startDate-${notification.id}`}
                name="startDate"
                defaultValue={formatDateForInput(notification.startDate)}
                required
                className="border-zinc-800 bg-zinc-900 text-zinc-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`endDate-${notification.id}`} className="text-zinc-200">
                Einddatum
              </Label>
              <Input
                type="datetime-local"
                id={`endDate-${notification.id}`}
                name="endDate"
                defaultValue={formatDateForInput(notification.endDate)}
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
                className="bg-zinc-800 hover:bg-zinc-700 border-none text-white"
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
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
