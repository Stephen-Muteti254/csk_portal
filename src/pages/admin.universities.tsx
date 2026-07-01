import { useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Plus, School, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UniversitiesApi } from "@/lib/api/universities";
import type { University } from "@/lib/types";
import { Helmet } from "react-helmet-async";

type Form = { name: string; shortName: string; location: string };
const EMPTY: Form = { name: "", shortName: "", location: "" };

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUniversities = async (search?: string) => {
    try {
      setLoading(true);

      const response = await UniversitiesApi.list(search);

      setUniversities(response.data);
    } catch (error) {
      toast.error("Failed to load universities");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUniversities();
  }, []);

  const [q, setQ] = useState("");
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchUniversities(q);
    }, 400);

    return () => clearTimeout(timeout);
  }, [q]);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<University | null>(null);
  const [deleting, setDeleting] = useState<University | null>(null);


  const handleCreateUniversity = async (v: Form) => {
    try {
      await UniversitiesApi.create({
        name: v.name,
        short_name: v.shortName,
        location: v.location,
      });

      toast.success("University added");

      setCreating(false);

      await fetchUniversities(q);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to create university"
      );
    }
  };


  const handleUpdateUniversity = async (v: Form) => {
    if (!editing) return;

    try {
      await UniversitiesApi.update(editing.id, {
        name: v.name,
        short_name: v.shortName,
        location: v.location,
      });

      toast.success("University updated");

      setEditing(null);

      await fetchUniversities(q);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to update university"
      );
    }
  };


  const handleDeleteUniversity = async () => {
    if (!deleting) return;

    try {
      await UniversitiesApi.remove(deleting.id);

      toast.success("University deleted");

      setDeleting(null);

      await fetchUniversities(q);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to delete university"
      );
    }
  };




  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Universities | CSK Admin</title>
      </Helmet>
      <div>
        <PageHeader
          title="Universities"
          description="Manage the universities whose students are registered on the CSK platform."
          actions={
            <Button onClick={() => setCreating(true)} className="shadow-elegant">
              <Plus className="size-4 mr-2" /> Add university
            </Button>
          }
        />

        <Card className="p-4 mb-4 shadow-card border-border/60">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, short name or location"
              className="pl-9"
            />
          </div>
        </Card>

        {universities.length === 0 ? (
          <Card className="p-16 text-center text-muted-foreground shadow-card border-border/60">
            No universities match your search.
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {universities.map((u) => {
              const count = u.student_count ?? 0;
              return (
                <Card key={u.id} className="p-5 shadow-card border-border/60 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="size-10 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
                      <School className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-tight">{u.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[u.shortName, u.location].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <Badge variant="secondary">{count} students</Badge>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => setEditing(u)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleting(u)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <UniversityDialog
          open={creating}
          onOpenChange={(o) => !o && setCreating(false)}
          title="Add university"
          description="Register a new university on the CSK platform."
          initial={EMPTY}
          submitLabel="Add university"
          onSubmit={handleCreateUniversity}
        />

        <UniversityDialog
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          title="Edit university"
          description="Update this university's details."
          initial={
            editing
              ? { name: editing.name, shortName: editing.shortName ?? "", location: editing.location ?? "" }
              : EMPTY
          }
          submitLabel="Save changes"
          onSubmit={handleUpdateUniversity}
        />

        <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this university?</AlertDialogTitle>
              <AlertDialogDescription>
                Removing <strong>{deleting?.name}</strong> won't delete its students, but they
                will no longer be linked to a current university. Continue?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDeleteUniversity}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}

function UniversityDialog({
  open,
  onOpenChange,
  title,
  description,
  initial,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  initial: Form;
  submitLabel: string;
  onSubmit: (v: Form) => Promise<void>;
}) {
  const [form, setForm] = useState<Form>(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    setBusy(true);

    try {
      await onSubmit({
        name: form.name.trim(),
        shortName: form.shortName.trim(),
        location: form.location.trim(),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="u-name">University name</Label>
            <Input
              id="u-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="University of Nairobi"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="u-short">Short name</Label>
              <Input
                id="u-short"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                placeholder="UoN"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-loc">Location</Label>
              <Input
                id="u-loc"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Nairobi"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
