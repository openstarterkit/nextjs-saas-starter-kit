"use client"

import { useFormStatus } from "react-dom"
import { useTranslations } from "next-intl"

import { deleteProject } from "@/app/actions/projects"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

/**
 * Delete project, behind one confirmation.
 *
 * The button in the danger zone used to delete on the first click, with no
 * undo. Now it opens a dialog that names the project and asks once. No typed
 * confirmation, unlike the account (delete-account.tsx): a project is one
 * record among many, not the whole account, and making people type its name
 * would be friction out of proportion.
 *
 * AlertDialog rather than Dialog, so a click outside does not dismiss it by
 * accident, and focus opens on Cancel: the harmless choice is the default one.
 * The server action keeps its own ownership check; the dialog only stops the
 * slip of a finger.
 */
export function DeleteProject({ id, name }: { id: string; name: string }) {
  const t = useTranslations("dashboard.projectDetail")

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          {t("delete")}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("deleteDescription", { name })}</AlertDialogDescription>
        </AlertDialogHeader>

        <form action={deleteProject}>
          <input type="hidden" name="id" value={id} />
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button type="button" variant="outline">
                {t("cancel")}
              </Button>
            </AlertDialogCancel>
            <ConfirmButton label={t("confirm")} pendingLabel={t("deleting")} />
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Disabled while the action runs, so a second click cannot send it twice. */
function ConfirmButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="destructive" disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : label}
    </Button>
  )
}
