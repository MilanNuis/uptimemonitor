"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Trash2Icon } from "lucide-react";
import { deleteNotification } from "@/app/actions";
import { toast } from "sonner";
import { useSWRConfig } from "swr";

export default function DeleteNotificationDialog({ id, title }: { id: string; title: string }) {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleDelete = async () => {
    if (submitting) return;

    setSubmitting(true);
    const result = await deleteNotification(id);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Kon melding niet verwijderen.");
      return;
    }

    toast.success("Melding verwijderd");
    mutate("notifications:all");
    mutate("notifications:active");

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
      <AlertDialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100 sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-zinc-100">Delete Notification</AlertDialogTitle>
          <AlertDialogDescription className="text-zinc-400">
            Weet je zeker dat je de melding <strong>"{title}"</strong> wilt verwijderen? Dit kan niet ongedaan worden gemaakt.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="bg-zinc-800 hover:bg-zinc-700 border-none text-white"
              disabled={submitting}
            >
              Cancel
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              className="bg-red-600 text-white hover:bg-red-500"
              onClick={handleDelete}
              disabled={submitting}
            >
              {submitting ? "Deleting..." : "Delete Notification"}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
