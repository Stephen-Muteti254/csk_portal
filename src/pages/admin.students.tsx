import { useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Filter,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/PageHeader";
import { InfiniteList } from "@/components/admin/InfiniteList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Student } from "@/lib/types";
import { StudentApi } from "@/lib/api/student";
import { UniversitiesApi } from "@/lib/api/universities";
import { Helmet } from "react-helmet-async";

type FormState = {
  name: string;
  email: string;
  phone: string;
  universityId: string;
};

const EMPTY: FormState = { name: "", email: "", phone: "", universityId: "" };

export default function StudentsPage() {

  const [students, setStudents] = useState<Student[]>([]);
  const [universities, setUniversities] = useState<any[]>([]);

  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingUniversities, setLoadingUniversities] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // filters
  const [q, setQ] = useState("");
  const [universityId, setUniversityId] = useState<string>("all");


  async function loadStudents() {
    try {
      setLoadingStudents(true);

      const response = await StudentApi.getAll();
      console.log(response);

      setStudents(response.data.data);

    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoadingStudents(false);
    }
  }

  async function loadUniversities() {
    try {
      setLoadingUniversities(true);

      const response = await UniversitiesApi.list();
      console.log(response);

      setUniversities(response.data);

    } catch {
      toast.error("Failed to load universities");
    } finally {
      setLoadingUniversities(false);
    }
  }

  useEffect(() => {
    loadStudents();
    loadUniversities();
  }, []);

  const filtered = useMemo(() => {
    const qLower = q.trim().toLowerCase();
    return students.filter((s) => {
      if (universityId !== "all" && s.universityId !== universityId) return false;
      if (!qLower) return true;
      return (
        s.name.toLowerCase().includes(qLower) ||
        s.email.toLowerCase().includes(qLower) ||
        s.phone.toLowerCase().includes(qLower) ||
        s.csk_id.toLowerCase().includes(qLower) ||
        s.id.toLowerCase().includes(qLower)
      );
    });
  }, [students, q, universityId]);

  // dialogs
  const [editing, setEditing] = useState<Student | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [issuedId, setIssuedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);



  async function handleCreateStudent(v: FormState) {
    try {
      const response = await StudentApi.create({
        name: v.name,
        email: v.email,
        phone: v.phone,
        universityId: v.universityId,
      });

      setIssuedId(response.data.data.csk_id);

      // await loadStudents();

      toast.success("Student registered");

      setCreating(false);
    } catch {
      toast.error("Failed to create student");
    }
  }

  async function handleUpdateStudent(v: FormState) {
    if (!editing) return;

    try {
      setEditingId(editing.csk_id);

      await StudentApi.update(editing.csk_id, {
        name: v.name,
        email: v.email,
        phone: v.phone,
        universityId: v.universityId,
      });

      // await loadStudents();

      toast.success("Student updated");
      setEditing(null);

    } catch {
      toast.error("Failed to update student");
    } finally {
      setEditingId(null);
    }
  }

  async function handleDeleteStudent() {
    if (!deleting) return;

    try {
      setDeletingId(deleting.csk_id);

      await StudentApi.delete(deleting.csk_id);

      await loadStudents();

      toast.success("Student deleted");
      setDeleting(null);

    } catch {
      toast.error("Failed to delete student");
    } finally {
      setDeletingId(null);
    }
  }

  function handleOpenCreateDialog() {
    setCreating(true);
  }

  function handleCloseCreateDialog(open: boolean) {
    if (!open) {
      setCreating(false);
    }
  }

  function handleCloseEditDialog(open: boolean) {
    if (!open) {
      setEditing(null);
    }
  }

  function handleCloseDeleteDialog(open: boolean) {
    if (!open) {
      setDeleting(null);
    }
  }

  function handleEdit(student: Student) {
    console.log(student);
    console.log(student.id);
    console.log(typeof student.id);
    setEditing(student);
  }

  function handleDelete(student: Student) {
    setDeleting(student);
  }

  if (loadingStudents || loadingUniversities) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Students | CSK Admin</title>
      </Helmet>
      <div>
        <PageHeader
          title="Students"
          description="Register, edit and manage student records across all CSK partner universities."
          actions={
            <Button onClick={handleOpenCreateDialog} className="shadow-elegant">
              <UserPlus className="size-4 mr-2" /> Add student
            </Button>
          }
        />

        <Card className="p-4 shadow-card border-border/60 mb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name, email, phone, ID or CSK ID"
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="size-4 text-muted-foreground" />
              <Select value={universityId} onValueChange={setUniversityId}>
                <SelectTrigger className="w-[240px]">
                  <SelectValue placeholder="All universities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All universities</SelectItem>
                  {universities.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Showing <span className="font-medium text-foreground">{filtered.length}</span> of {students.length} students
          </p>
        </Card>

        <Card className="shadow-card border-border/60 overflow-hidden">
          <div
            ref={scrollRef}
            className="max-h-[60vh] overflow-auto"
            style={{ scrollbarWidth: "auto" }}
          >
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead>CSK ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  {/*<TableHead>ID Number</TableHead>*/}
                  <TableHead>University</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <InfiniteList
                  items={filtered}
                  scrollRef={scrollRef}
                  empty={
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                        No students match your filters.
                      </TableCell>
                    </TableRow>
                  }
                  renderRow={(s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">{s.csk_id}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-muted-foreground">{s.email}</TableCell>
                      <TableCell className="text-muted-foreground">{s.phone}</TableCell>
                      {/*<TableCell className="text-muted-foreground">{s.idNumber}</TableCell>*/}
                      <TableCell className="text-muted-foreground">{s.universityName}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(s)}
                          disabled={editingId === s.csk_id}
                        >
                          {editingId === s.csk_id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Pencil className="size-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(s)}
                          disabled={deletingId === s.csk_id}
                          className="text-destructive hover:text-destructive"
                        >
                          {deletingId === s.csk_id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                />
              </TableBody>
            </Table>
          </div>
        </Card>

        <StudentDialog
          open={creating}
          onOpenChange={(o) => !o && setCreating(false)}
          title="Add new student"
          description="Register a new student. A unique CSK ID will be issued automatically."
          initial={EMPTY}
          universities={universities}
          submitLabel="Register student"
          onSubmit={handleCreateStudent}
        />

        <StudentDialog
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          title="Edit student"
          description="Update this student's record."
          initial={
            editing
              ? {
                  name: editing.name,
                  email: editing.email,
                  phone: editing.phone,
                  universityId: editing.universityId,
                }
              : EMPTY
          }
          universities={universities}
          submitLabel="Save changes"
          onSubmit={handleUpdateStudent}
        />

        <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this student?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove <strong>{deleting?.name}</strong> ({deleting?.csk_id})
                from CSK records. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDeleteStudent}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={!!issuedId} onOpenChange={(o) => !o && setIssuedId(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Student registered</DialogTitle>
              <DialogDescription>
                Issue the student with the unique CSK ID below for future reference.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-6 text-center">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                CSK Identification Number
              </p>
              <p className="font-mono text-2xl font-semibold text-primary">{issuedId}</p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  if (issuedId) {
                    navigator.clipboard?.writeText(issuedId);
                    toast.success("CSK ID copied");
                  }
                }}
              >
                <Copy className="size-4 mr-2" /> Copy
              </Button>
              <Button onClick={() => setIssuedId(null)}>Done</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

function StudentDialog({
  open,
  onOpenChange,
  title,
  description,
  initial,
  universities,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  initial: FormState;
  universities: { id: string; name: string }[];
  submitLabel: string;
  onSubmit: (v: FormState) => Promise<void> | void;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.universityId) {
      toast.error("All fields are required");
      return;
    }
    setBusy(true);
    try {
      await onSubmit(form);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">          
            <div className="space-y-2">
              <Label htmlFor="s-name">Full name</Label>
              <Input
                id="s-name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Jane Wanjiku"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="s-email">Email</Label>
              <Input
                id="s-email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="jane@example.ac.ke"
              />
            </div>
          </div>            
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="s-phone">Phone</Label>
              <Input
                id="s-phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+254 7XX XXX XXX"
              />
            </div>
            <div className="space-y-2">
              <Label>University</Label>
              <Select
                value={form.universityId}
                onValueChange={(v) => set("universityId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select university" />
                </SelectTrigger>
                <SelectContent>
                  {universities.length === 0 && (
                    <div className="text-xs text-muted-foreground px-2 py-1.5">
                      Add a university first
                    </div>
                  )}
                  {universities.map((u) => (
                    <SelectItem
                        key={u.id}
                        value={u.id}
                    >
                        {u.name}
                    </SelectItem>
                ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4 mr-2" />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
