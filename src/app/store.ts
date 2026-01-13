import { create } from 'zustand';

// Simple UUID generator
function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
import type {
  Settings,
  Resource,
  Project,
  Assignment,
  Week,
  PlanDTO,
} from './types';
import { selectWeeks } from './selectors';

interface AppState {
  // State
  settings: Settings;
  resources: Resource[];
  projects: Project[];
  assignments: Assignment[];
  weeks: Week[]; // Derived from settings

  // Actions - Settings
  updateSettings: (settings: Partial<Settings>) => void;
  resetSettings: () => void;

  // Actions - Resources
  addResource: (resource: Omit<Resource, 'id'>) => void;
  updateResource: (id: string, resource: Partial<Resource>) => void;
  deleteResource: (id: string) => void;

  // Actions - Projects
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Actions - Assignments
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  updateAssignment: (id: string, assignment: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;

  // Actions - Plan
  loadPlan: (plan: PlanDTO) => void;
  resetPlan: () => void;
}

const defaultSettings: Settings = {
  startDate: new Date().toISOString().split('T')[0],
  weeksPlanned: 12,
  stdWeekHoursDefault: 40,
  globalFocusTime: 0.6,
  sicknessPct: 0.1,
  meetingsPct: 0.1,
  coordinationPct: 0.1,
  unplannedFixesPct: 0.2,
  plannedWorkPct: 0.4,
};

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  settings: defaultSettings,
  resources: [],
  projects: [],
  assignments: [],
  weeks: selectWeeks(defaultSettings),

  // Update settings and regenerate weeks
  updateSettings: (partialSettings) => {
    set((state) => {
      const newSettings = { ...state.settings, ...partialSettings };
      return {
        settings: newSettings,
        weeks: selectWeeks(newSettings),
      };
    });
  },

  resetSettings: () => {
    set({
      settings: defaultSettings,
      weeks: selectWeeks(defaultSettings),
    });
  },

  // Resource actions
  addResource: (resourceData) => {
    const newResource: Resource = {
      id: uuidv4(),
      ...resourceData,
    };
    set((state) => ({
      resources: [...state.resources, newResource],
    }));
  },

  updateResource: (id, partialResource) => {
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === id ? { ...r, ...partialResource } : r
      ),
    }));
  },

  deleteResource: (id) => {
    set((state) => ({
      resources: state.resources.filter((r) => r.id !== id),
      assignments: state.assignments.filter((a) => a.assigneeId !== id),
    }));
  },

  // Project actions
  addProject: (projectData) => {
    const newProject: Project = {
      id: uuidv4(),
      ...projectData,
    };
    set((state) => ({
      projects: [...state.projects, newProject],
    }));
  },

  updateProject: (id, partialProject) => {
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...partialProject } : p
      ),
    }));
  },

  deleteProject: (id) => {
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      assignments: state.assignments.filter((a) => a.projectId !== id),
    }));
  },

  // Assignment actions
  addAssignment: (assignmentData) => {
    const newAssignment: Assignment = {
      id: uuidv4(),
      ...assignmentData,
    };
    set((state) => ({
      assignments: [...state.assignments, newAssignment],
    }));
  },

  updateAssignment: (id, partialAssignment) => {
    set((state) => ({
      assignments: state.assignments.map((a) =>
        a.id === id ? { ...a, ...partialAssignment } : a
      ),
    }));
  },

  deleteAssignment: (id) => {
    set((state) => ({
      assignments: state.assignments.filter((a) => a.id !== id),
    }));
  },

  // Plan actions
  loadPlan: (plan) => {
    set({
      settings: plan.settings,
      resources: plan.resources,
      projects: plan.projects,
      assignments: plan.assignments,
      weeks: plan.weeks,
    });
  },

  resetPlan: () => {
    set({
      settings: defaultSettings,
      resources: [],
      projects: [],
      assignments: [],
      weeks: selectWeeks(defaultSettings),
    });
  },
}));
