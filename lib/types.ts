export type UserRole = "admin" | "trainer" | "placement_officer" | "student";
export type AppRole = "Trainer" | "Placement Officer" | "Admin" | "Student";

export interface Student {
  studentId: string;
  registerNo: string;
  fullName: string;
  gender: string;
  dob: string;
  mobile: string;
  email: string;
  college: string;
  degree: string;
  department: string;
  specialization: string;
  yearOfStudy: string;
  cgpa: string;
  hasBacklogs: string;
  backlogCount: string;
  preferredIndustry: string;
  preferredRole: string;
  preferredLocation: string;
  higherStudiesPlanned: string;
  govtJobPrep: string;
}

export interface CategoryResponse {
  categoryId: number;
  scores: (number | null)[];
  observationNotes: string;
}

export interface Assessment {
  id: string;
  student: Student;
  responses: CategoryResponse[];
  overallRatings: Record<string, number | null>;
  trainerRemarks: string;
  finalRecommendation: string;
  trainerName: string;
  createdAt: string;
  status: "draft" | "submitted";
}

export interface ClassificationBand {
  min: number;
  max: number;
  label: string;
  band: string;
}

export interface CareerSuggestion {
  role: string;
  suitability: number;
  reason: string;
  strengthenSkill: string;
}

export interface JwtPayload {
  id: string;
  role: UserRole;
  collegeId: string | null;
  email: string;
}

export interface ApiUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}
