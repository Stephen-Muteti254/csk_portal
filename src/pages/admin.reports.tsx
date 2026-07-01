import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Filter,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/PageHeader";
import { InfiniteList } from "@/components/admin/InfiniteList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  type Report,
  type ReportCategory,
  type ReportStatus,
} from "@/lib/types";

import { ReportApi } from "@/lib/api/report";
import { StudentApi } from "@/lib/api/student";
import { UniversitiesApi } from "@/lib/api/universities";
import { Helmet } from "react-helmet-async";

const STATUS_STYLE: Record<ReportStatus, string> = {
  Pending: "bg-warning/15 text-warning-foreground border-warning/40",
  "In Progress": "bg-primary/10 text-primary border-primary/30",
  Resolved: "bg-success/15 text-success border-success/30",
};

export default function ReportsPage() {
  useEffect(() => {
    loadReports();
    // loadStudents();
    loadUniversities();
  }, []);

  async function refresh() {
    await loadReports();
  }

  const [reports, setReports] = useState<Report[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [universities, setUniversities] = useState<any[]>([]);

  const [loadingReports, setLoadingReports] = useState(true);

  // filters
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [universityId, setUniversityId] = useState<string>("all");

  async function loadReports() {
    try {
      setLoadingReports(true);

      const response = await ReportApi.getAll();
      console.log(response);

      setReports(response.data.data);
    } catch {
      toast.error("Failed to load reports");
    } finally {
      setLoadingReports(false);
    }
  }

  async function loadUniversities() {
    try {
      const response = await UniversitiesApi.list();

      setUniversities(response.data);
    } catch {
      toast.error("Failed to load universities");
    }
  }

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return reports.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (category !== "all" && r.category !== category) return false;
      if (universityId !== "all" && r.universityId !== universityId) return false;
      if (!s) return true;
      return (
        r.category.toLowerCase().includes(s) ||
        r.description.toLowerCase().includes(s) ||
        r.studentName.toLowerCase().includes(s) ||
        r.cskId.toLowerCase().includes(s) ||
        r.universityName.toLowerCase().includes(s)
      );
    });
  }, [reports, q, status, category, universityId]);

  const counts = useMemo(
    () => ({
      Pending: reports.filter((r) => r.status === "Pending").length,
      "In Progress": reports.filter((r) => r.status === "In Progress").length,
      Resolved: reports.filter((r) => r.status === "Resolved").length,
    }),
    [reports],
  );

  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<Report | null>(null);
  const [deleting, setDeleting] = useState<Report | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  async function handleStatusChange(
    id: string,
    status: ReportStatus
  ) {
      try {

          await ReportApi.updateStatus(
              id,
              {
                  status
              }
          );

          setReports(prev =>
              prev.map(report =>
                  report.id === id
                      ? { ...report, status }
                      : report
              )
          );

          toast.success(`Marked as ${status}`);

      } catch {
          toast.error("Failed to update report");
      }
  }

  async function handleDeleteReport() {
    if (!deleting) return;

    try {
      await ReportApi.delete(deleting.id);

      console.log(deleting.id);

      toast.success("Report deleted");
      setDeleting(null);

      refresh();
    } catch {
      toast.error("Failed to delete report");
    }
  }

  function handleViewReport(report: Report) {
    setViewing(report);
  }

  if (loadingReports) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Reports | CSK Admin</title>
      </Helmet>
      <div>
        <PageHeader
          title="Student reports"
          description="Receive, triage and resolve concerns submitted by students across CSK partner universities."
          actions={
            <Button onClick={() => setCreating(true)} className="shadow-elegant">
              <Plus className="size-4 mr-2" /> Log report
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          {(["Pending", "In Progress", "Resolved"] as ReportStatus[]).map((st) => (
            <Card key={st} className="p-4 shadow-card border-border/60">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{st}</p>
                  <p className="text-2xl font-semibold mt-1">{counts[st]}</p>
                </div>
                <div className="size-10 rounded-lg grid place-items-center bg-muted">
                  {st === "Pending" ? (
                    <Clock className="size-5 text-warning" />
                  ) : st === "In Progress" ? (
                    <Loader2 className="size-5 text-primary" />
                  ) : (
                    <CheckCircle2 className="size-5 text-success" />
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-4 shadow-card border-border/60 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search reports, students or universities"
                className="pl-9"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {REPORT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {REPORT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Select value={universityId} onValueChange={setUniversityId}>
              <SelectTrigger className="w-[260px]">
                <SelectValue placeholder="University" />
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
            <p className="text-xs text-muted-foreground ml-auto">
              Showing <span className="text-foreground font-medium">{filtered.length}</span> of {reports.length}
            </p>
          </div>
        </Card>

        <Card className="shadow-card border-border/60 overflow-hidden">
          <div ref={scrollRef} className="max-h-[58vh] overflow-auto" style={{ scrollbarWidth: "auto" }}>
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead>Category</TableHead>
                  {/*<TableHead>Category</TableHead>*/}
                  <TableHead>Student</TableHead>
                  <TableHead>University</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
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
                        <ClipboardList className="size-6 mx-auto mb-2 opacity-60" />
                        No reports match your filters.
                      </TableCell>
                    </TableRow>
                  }
                  renderRow={(r) => (
                    <TableRow
                      key={r.id}
                      className="cursor-pointer"
                      onClick={() => handleViewReport(r)}
                    >
                      <TableCell className="font-medium max-w-[220px] truncate">
                        {r.category}
                      </TableCell>
                      {/*<TableCell>
                        <Badge variant="outline">{r.category}</Badge>
                      </TableCell>*/}
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col">
                          <span>{r.studentName}</span>
                          <span className="text-xs font-mono">{r.cskId}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{r.universityName}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs ${STATUS_STYLE[r.status]}`}
                        >
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {new Date(r.updatedAt).toLocaleString()}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={r.status}
                          onValueChange={(v) =>
                            handleStatusChange(r.id, v as ReportStatus)
                          }
                        >
                          <SelectTrigger className="h-8 w-[140px] ml-auto">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {REPORT_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  )}
                />
              </TableBody>
            </Table>
          </div>
        </Card>

        <CreateReportDialog
          open={creating}
          onOpenChange={(o) => !o && setCreating(false)}
          students={students}
          onCreated={() => {
            setCreating(false);
            refresh();
          }}
        />

        <ReportDetailsDialog
          report={viewing}
          onOpenChange={(o) => !o && setViewing(null)}
          onChange={() => refresh()}
          onDelete={() => {
            if (viewing) {
              setDeleting(viewing);
              setViewing(null);
            }
          }}
        />

        <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this report?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes the report from CSK records.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDeleteReport}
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

function CreateReportDialog({
  open,
  onOpenChange,
  students,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  students: { id: string; name: string; universityName: string }[];
  onCreated: () => void;
}) {
  const [cskId, setCskId] = useState("");
  const [category, setCategory] = useState<ReportCategory>("Counselling");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setCskId("");
      setCategory("Counselling");
      setDescription("");
    }
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!cskId || !description) {
      toast.error("All fields are required");
      return;
    }

    setBusy(true);

    try {
      await ReportApi.create({
        cskId,
        category,
        description,
      });

      toast.success("Report logged");

      onCreated();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
        "Failed to log report"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log a student report</DialogTitle>
          <DialogDescription>
            Record an incident or concern submitted by a registered student.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="r-csk-id">CSK ID</Label>
            <Input
              id="r-csk-id"
              value={cskId}
              onChange={(e) => setCskId(e.target.value)}
              placeholder="CSK-123456"
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as ReportCategory)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="r-desc">Description</Label>
            <Textarea
              id="r-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide more context about the issue"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : "Log report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReportDetailsDialog({
  report,
  onOpenChange,
  onChange,
  onDelete,
}: {
  report: Report | null;
  onOpenChange: (o: boolean) => void;
  onChange: () => void;
  onDelete: () => void;
}) {
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<ReportStatus>("Pending");

  useEffect(() => {
    if (report) {
      setNotes(report.notes ?? "");
      setStatus(report.status);
    }
  }, [report]);

  async function handleSaveChanges() {
    if (!report) return;

    try {
      await ReportApi.update(report.id, {
        status,
        notes,
      });

      toast.success("Report updated");

      onChange();
      onOpenChange(false);
    } catch {
      toast.error("Failed to update report");
    }
  }

  if (!report) return null;

  return (
    <Dialog open={!!report} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {report.subject || report.category}
            <Badge variant="outline">{report.category}</Badge>
          </DialogTitle>
          <DialogDescription>
            From <strong>{report.studentName}</strong> ({report.studentId}) ·{" "}
            {report.universityName}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-md bg-muted/60 p-3 text-sm whitespace-pre-wrap">
            {report.description}
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
            <div>
              <p className="uppercase tracking-wider">Created</p>
              <p className="text-foreground mt-0.5">
                {new Date(report.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="uppercase tracking-wider">Last updated</p>
              <p className="text-foreground mt-0.5">
                {new Date(report.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ReportStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Internal notes</Label>
            <Textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about how this report is being handled…"
            />
          </div>
        </div>
        <DialogFooter className="flex-row justify-between sm:justify-between">
          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="size-4 mr-2" /> Delete
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button
              onClick={handleSaveChanges}
            >
              Save changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
