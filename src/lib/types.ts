export type University = {
  id: string;
  name: string;
  shortName?: string;
  location?: string;
  createdAt: string;
};

export type Student = {
  id: string;
  csk_id: string;
  uuid: string;
  name: string;
  email: string;
  phone: string;
  universityId: string;
  universityName: string;
  createdAt: string;
};

export const REPORT_CATEGORIES = [
  "Counselling",
  "Abuse Support",
  "Academic Follow-Up",
  "Financial Wellbeing",
  "Awareness Events",
] as const;
export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_STATUSES = ["Pending", "In Progress", "Resolved"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type Report = {
  id: string;
  studentName: string;
  universityName: string;
  category: ReportCategory;
  description: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  notes?: string;
};
