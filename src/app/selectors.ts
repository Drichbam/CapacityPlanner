import type { Settings, Week, Resource, Assignment, Project } from './types';
import { generateWeeks, calculateRoleKPIs, calculateAllocatedHours } from './calc';

/**
 * Selects weeks from settings
 */
export function selectWeeks(settings: Settings): Week[] {
  return generateWeeks(settings);
}

/**
 * Selects resource KPIs grouped by role
 */
export function selectResourceKPIs(
  resources: Resource[],
  assignments: Assignment[],
  weeks: Week[]
): Record<string, ReturnType<typeof calculateRoleKPIs>> {
  const roles = [...new Set(resources.map((r) => r.role))];
  const kpis: Record<string, ReturnType<typeof calculateRoleKPIs>> = {};

  for (const role of roles) {
    kpis[role] = calculateRoleKPIs(role, resources, assignments, weeks);
  }

  return kpis;
}

/**
 * Selects project totals
 */
export interface ProjectTotal {
  projectId: string;
  projectName: string;
  totalAllocatedHours: number;
  assignments: Assignment[];
}

export function selectProjectTotals(
  projects: Project[],
  assignments: Assignment[],
  resources: Resource[],
  weeks: Week[]
): ProjectTotal[] {
  return projects.map((project) => {
    const projectAssignments = assignments.filter(
      (a) => a.projectId === project.id
    );

    let totalAllocatedHours = 0;
    for (const assignment of projectAssignments) {
      const resource = resources.find((r) => r.id === assignment.assigneeId);
      if (resource) {
        totalAllocatedHours += calculateAllocatedHours(
          assignment,
          resource,
          weeks
        );
      }
    }

    return {
      projectId: project.id,
      projectName: project.name,
      totalAllocatedHours,
      assignments: projectAssignments,
    };
  });
}
