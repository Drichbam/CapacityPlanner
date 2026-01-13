export type UUID = string;
export type ISODate = string; // ISO 8601 date string

export interface Settings {
  startDate: ISODate;
  weeksPlanned: number;
  stdWeekHoursDefault: number;
  globalFocusTime: number;
  sicknessPct?: number;
  meetingsPct?: number;
  coordinationPct?: number;
  unplannedFixesPct?: number;
  plannedWorkPct?: number;
}

export type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface Week {
  id: ISODate; // Week start date as ISO string
  index: number; // Week index (1-based)
  year: number;
  quarter: Quarter;
  label: string; // e.g., "Wk2 - Mon Jan 05"
  start: ISODate;
}

export type ResourceType = 'Employee' | 'Placeholder';

export interface Resource {
  id: UUID;
  name: string;
  title: string;
  role: string;
  type: ResourceType;
  stdWeekHours: number;
  focusTime: number; // 0-1
  plannableShare: number; // 0-1
  bufferForFixes: number; // 0-1
}

export interface Project {
  id: UUID;
  name: string;
  status: string;
  category: string; // e.g., "Feature" or "Foundation"
  notes?: string;
}

export interface Assignment {
  id: UUID;
  projectId: UUID;
  assigneeId: UUID;
  function: string;
  weeksEffortEst: number;
  startWeekId: ISODate; // Reference to Week.id
  endWeekId: ISODate; // Reference to Week.id
  allocPercent: number; // 0-1, allocation percentage for this assignment
}

export interface PlanMeta {
  name: string;
  createdAt: ISODate;
  updatedAt: ISODate;
  author?: string;
  notes?: string;
}

export interface PlanDTO {
  schemaVersion: '1.0.0';
  meta: PlanMeta;
  settings: Settings;
  weeks: Week[];
  resources: Resource[];
  projects: Project[];
  assignments: Assignment[];
}
