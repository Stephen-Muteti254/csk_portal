/**
 * Local mock-store. Mirrors the shape the backend will return so swapping to
 * real `api` calls later is a one-file change. All "mutations" go through here
 * to keep components agnostic of persistence.
 */
import {
  REPORT_CATEGORIES,
  type Report,
  type ReportCategory,
  type ReportStatus,
  type Student,
  type University,
} from "./types";

const LS = {
  universities: "csk.universities",
  students: "csk.students",
  reports: "csk.reports",
  counter: "csk.counter",
};

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return (
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36)
  );
}

function nextCskId(): string {
  const n = (read<number>(LS.counter, 0) || 0) + 1;
  write(LS.counter, n);
  const year = new Date().getFullYear();
  return `CSK-${year}-${String(n).padStart(5, "0")}`;
}

function seed() {
  if (!isBrowser()) return;
  if (localStorage.getItem(LS.universities)) return;
  const now = new Date().toISOString();
  const unis: University[] = [
    { id: uid(), name: "University of Nairobi", shortName: "UoN", location: "Nairobi", createdAt: now },
    { id: uid(), name: "Kenyatta University", shortName: "KU", location: "Nairobi", createdAt: now },
    { id: uid(), name: "Moi University", shortName: "MU", location: "Eldoret", createdAt: now },
    { id: uid(), name: "Jomo Kenyatta University of Agriculture and Technology", shortName: "JKUAT", location: "Juja", createdAt: now },
    { id: uid(), name: "Strathmore University", shortName: "SU", location: "Nairobi", createdAt: now },
  ];
  write(LS.universities, unis);
  write(LS.students, []);
  write(LS.reports, []);
}
seed();

/* ---------- Universities ---------- */
export const UniversitiesStore = {
  list(): University[] {
    return read<University[]>(LS.universities, []).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  },
  create(input: Omit<University, "id" | "createdAt">): University {
    const u: University = { ...input, id: uid(), createdAt: new Date().toISOString() };
    write(LS.universities, [...read<University[]>(LS.universities, []), u]);
    return u;
  },
  update(id: string, patch: Partial<University>): University | null {
    const all = read<University[]>(LS.universities, []);
    const idx = all.findIndex((u) => u.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...patch };
    write(LS.universities, all);
    // propagate name change to students/reports
    if (patch.name) {
      const students = read<Student[]>(LS.students, []).map((s) =>
        s.universityId === id ? { ...s, universityName: patch.name! } : s,
      );
      write(LS.students, students);
      const reports = read<Report[]>(LS.reports, []).map((r) =>
        r.universityId === id ? { ...r, universityName: patch.name! } : r,
      );
      write(LS.reports, reports);
    }
    return all[idx];
  },
  remove(id: string): boolean {
    const all = read<University[]>(LS.universities, []);
    write(LS.universities, all.filter((u) => u.id !== id));
    return true;
  },
};

/* ---------- Students ---------- */
export const StudentsStore = {
  list(): Student[] {
    return read<Student[]>(LS.students, []).sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );
  },
  create(input: {
    name: string;
    email: string;
    phone: string;
    idNumber: string;
    universityId: string;
  }): Student {
    const uni = UniversitiesStore.list().find((u) => u.id === input.universityId);
    const s: Student = {
      id: nextCskId(),
      uuid: uid(),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      idNumber: input.idNumber.trim(),
      universityId: input.universityId,
      universityName: uni?.name ?? "—",
      createdAt: new Date().toISOString(),
    };
    write(LS.students, [s, ...read<Student[]>(LS.students, [])]);
    return s;
  },
  update(id: string, patch: Partial<Student>): Student | null {
    const all = read<Student[]>(LS.students, []);
    const idx = all.findIndex((s) => s.id === id);
    if (idx < 0) return null;
    let updated = { ...all[idx], ...patch };
    if (patch.universityId) {
      const uni = UniversitiesStore.list().find((u) => u.id === patch.universityId);
      updated.universityName = uni?.name ?? updated.universityName;
    }
    all[idx] = updated;
    write(LS.students, all);
    return updated;
  },
  remove(id: string): boolean {
    write(
      LS.students,
      read<Student[]>(LS.students, []).filter((s) => s.id !== id),
    );
    return true;
  },
};

/* ---------- Reports ---------- */
export const ReportsStore = {
  list(): Report[] {
    return read<Report[]>(LS.reports, []).sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );
  },
  create(input: {
    studentId: string;
    category: ReportCategory;
    subject: string;
    description: string;
  }): Report | null {
    const student = StudentsStore.list().find((s) => s.id === input.studentId);
    if (!student) return null;
    const now = new Date().toISOString();
    const r: Report = {
      id: uid(),
      studentId: student.id,
      studentName: student.name,
      universityId: student.universityId,
      universityName: student.universityName,
      category: input.category,
      subject: input.subject,
      description: input.description,
      status: "Pending",
      createdAt: now,
      updatedAt: now,
    };
    write(LS.reports, [r, ...read<Report[]>(LS.reports, [])]);
    return r;
  },
  update(id: string, patch: Partial<Report>): Report | null {
    const all = read<Report[]>(LS.reports, []);
    const idx = all.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
    write(LS.reports, all);
    return all[idx];
  },
  setStatus(id: string, status: ReportStatus) {
    return ReportsStore.update(id, { status });
  },
  remove(id: string) {
    write(
      LS.reports,
      read<Report[]>(LS.reports, []).filter((r) => r.id !== id),
    );
    return true;
  },
  // Demo helper to surface the report queue
  seedSampleIfEmpty() {
    if (!isBrowser()) return;
    const existing = read<Report[]>(LS.reports, []);
    if (existing.length) return;
    const students = StudentsStore.list().slice(0, 3);
    students.forEach((s, i) => {
      ReportsStore.create({
        studentId: s.id,
        category: REPORT_CATEGORIES[i % REPORT_CATEGORIES.length],
        subject: "Sample concern",
        description: "Auto-generated sample report for demo purposes.",
      });
    });
  },
};
