import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileWarning,
  Loader2,
  School,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/admin/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { ReportApi } from "@/lib/api/report";
import { StudentApi } from "@/lib/api/student";
import { UniversitiesApi } from "@/lib/api/universities";
import { Helmet } from "react-helmet-async";

export default function Dashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [unis, setUnis] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);

      const [studentsRes, unisRes, reportsRes] = await Promise.all([
        StudentApi.getAll(),
        UniversitiesApi.list(),
        ReportApi.getAll(),
      ]);

      setStudents(studentsRes.data.data);
      setUnis(unisRes.data);
      setReports(reportsRes.data.data);
    } catch (err) {
        console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(
    () => [
      {
        label: "Total students",
        value: students.length,
        icon: Users,
        accent: "text-primary bg-primary/10",
      },
      {
        label: "Universities",
        value: unis.length,
        icon: School,
        accent: "text-chart-5 bg-chart-5/10",
      },
      {
        label: "Open reports",
        value: reports.filter((r) => r.status !== "Resolved").length,
        icon: FileWarning,
        accent: "text-warning bg-warning/15",
      },
      {
        label: "Resolved",
        value: reports.filter((r) => r.status === "Resolved").length,
        icon: CheckCircle2,
        accent: "text-success bg-success/15",
      },
    ],
    [students.length, unis.length, reports],
  );

  const recent = [...reports]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 6);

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
          <title>Dashboard | CSK Admin</title>
      </Helmet>
      <div>
        <PageHeader
          title="Welcome back"
          description="An overview of student records, universities and active reports across the CSK network."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <Card key={s.label} className="shadow-card border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {s.label}
                    </p>
                    <p className="text-3xl font-semibold mt-2">{s.value}</p>
                  </div>
                  <div className={`size-11 rounded-xl grid place-items-center ${s.accent}`}>
                    <s.icon className="size-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-4 mt-6">
          <Card className="lg:col-span-2 shadow-card border-border/60">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-semibold">Recent reports</h2>
                  <p className="text-xs text-muted-foreground">
                    Latest student concerns submitted to CSK.
                  </p>
                </div>
                <Link
                  to="/admin/reports"
                  className="text-sm text-primary inline-flex items-center gap-1 hover:underline"
                >
                  View all <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
              {recent.length === 0 ? (
                <div className="text-sm text-muted-foreground py-8 text-center">
                  No reports yet.
                </div>
              ) : (
                <ul className="divide-y">
                  {recent.map((r) => (
                    <li key={r.id} className="py-3 flex items-center gap-3">
                      <div className="size-9 rounded-md bg-muted grid place-items-center text-muted-foreground">
                        {r.status === "Pending" ? (
                          <Clock className="size-4" />
                        ) : r.status === "In Progress" ? (
                          <Loader2 className="size-4" />
                        ) : (
                          <CheckCircle2 className="size-4 text-success" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {r.category}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {r.studentName} · {r.universityName}
                        </p>
                      </div>
                      <Badge
                        variant={
                          r.status === "Resolved"
                            ? "default"
                            : r.status === "In Progress"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {r.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/60">
            <CardContent className="p-5">
              <h2 className="font-semibold">Universities</h2>
              <p className="text-xs text-muted-foreground">
                Institutions currently registered.
              </p>
              <ul className="mt-4 space-y-2 max-h-72 overflow-auto pr-1">
                {unis.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-border/60 px-3 py-2 text-sm"
                  >
                    <span className="truncate">{u.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {
                        students.filter(
                          (s) => String(s.universityId) === String(u.id)
                        ).length
                      }
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
