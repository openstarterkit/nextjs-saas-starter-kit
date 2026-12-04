"use client"

import { useTranslations } from "next-intl"

import { useState } from "react"
import { setUserRole } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/sonner"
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

interface PromoteUserButtonProps {
  userId: string
  /** Shown in the confirmation, so the admin sees who they are promoting. */
  email: string
  currentRole: "USER" | "ADMIN"
}

/**
 * Make Admin, behind one confirmation.
 *
 * It used to promote on the first click, in a list where the buttons of every
 * row sit one above the other: a slip landed on the wrong person, and nothing
 * in the panel takes the role back. The dialog names the account and says
 * that. AlertDialog, so a click outside does not dismiss it, and focus opens
 * on Cancel.
 */
export function PromoteUserButton({ userId, email, currentRole }: PromoteUserButtonProps) {
  const t = useTranslations("admin")
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function promote() {
    setLoading(true)
    try {
      // The role on screen travels with the request: if someone else promoted
      // this user meanwhile, the action refuses instead of demoting them.
      await setUserRole(userId, "ADMIN", currentRole)
      toast.success(t("rolePromoted"))
      setOpen(false)
    } catch {
      toast.error(t("roleFailed"))
    } finally {
      setLoading(false)
    }
  }

  if (currentRole === "ADMIN") return null

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          {t("makeAdmin")}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("promoteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("promoteDescription", { email })}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button type="button" variant="outline" disabled={loading}>
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
          <Button type="button" onClick={promote} loading={loading}>
            {t("makeAdmin")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
