import { format, addWeeks, startOfWeek, parseISO } from 'date-fns';
import type { Week, Resource, Assignment, Settings, Quarter } from './types';

/**
 * Generates weeks array from settings
 * WeekStartDate[i] = StartDate + 7*(i-1)
 * WeekLabel = 'Wk{index} - Mon MMM dd'
 */
export function generateWeeks(settings: Settings): Week[] {
  const startDate = parseISO(settings.startDate);
  const weeks: Week[] = [];

  for (let i = 1; i <= settings.weeksPlanned; i++) {
    const weekStart = addWeeks(startOfWeek(startDate, { weekStartsOn: 1 }), i - 1);
    const weekStartISO = weekStart.toISOString().split('T')[0];
    
    const year = weekStart.getFullYear();
    const month = weekStart.getMonth();
    const quarter: Quarter = month < 3 ? 'Q1' : month < 6 ? 'Q2' : month < 9 ? 'Q3' : 'Q4';
    
    const label = `Wk${i} - ${format(weekStart, 'EEE MMM dd')}`;

    weeks.push({
      id: weekStartISO,
      index: i,
      year,
      quarter,
      label,
      start: weekStartISO,
    });
  }

  return weeks;
}

/**
 * Calculates derived hours for a resource
 * FocusWeeklyHours = StdWeeklyHours * FocusTime
 * PlannableWeeklyHours = StdWeeklyHours * PlannableShare
 * FixesWeeklyHours = StdWeeklyHours * BufferForFixes
 */
export function calculateResourceHours(resource: Resource) {
  return {
    focusWeeklyHours: resource.stdWeekHours * resource.focusTime,
    plannableWeeklyHours: resource.stdWeekHours * resource.plannableShare,
    fixesWeeklyHours: resource.stdWeekHours * resource.bufferForFixes,
  };
}

/**
 * Calculates total allocated hours for an assignment
 * OverlapWeeks = count(Weeks within [StartWeek, EndWeek])
 * AllocatedTotalHours = OverlapWeeks * Alloc% * Assignee.PlannableWeeklyHours
 */
export function calculateAllocatedHours(
  assignment: Assignment,
  resource: Resource,
  weeks: Week[]
): number {
  const overlapWeeks = weeks.filter(
    (w) => w.id >= assignment.startWeekId && w.id <= assignment.endWeekId
  ).length;

  const plannableWeeklyHours = resource.stdWeekHours * resource.plannableShare;
  return overlapWeeks * assignment.allocPercent * plannableWeeklyHours;
}

/**
 * Calculates weekly allocation percentage for a resource in a specific week
 * WeeklyAllocPercent[R,W] = sum Alloc% for R active in W
 */
export function calculateWeeklyAllocPercent(
  resourceId: string,
  weekId: string,
  assignments: Assignment[]
): number {
  return assignments
    .filter(
      (a) =>
        a.assigneeId === resourceId &&
        a.startWeekId <= weekId &&
        weekId <= a.endWeekId
    )
    .reduce((sum, a) => sum + a.allocPercent, 0);
}

/**
 * Calculates weekly allocation hours for a resource in a specific week
 * WeeklyAllocHours[R,W] = WeeklyAllocPercent[R,W] * R.StdWeeklyHours
 */
export function calculateWeeklyAllocHours(
  resourceId: string,
  weekId: string,
  assignments: Assignment[],
  resource: Resource
): number {
  const percent = calculateWeeklyAllocPercent(resourceId, weekId, assignments);
  return percent * resource.stdWeekHours;
}

/**
 * Calculates role-based KPIs
 * TotalFocusTime = sum(FocusWeeklyHours[R] * WeeksPlanned)
 * TotalPlannable = sum(PlannableWeeklyHours[R] * WeeksPlanned)
 * TotalAllocated = sum(OverlapWeeks * Alloc% * PlannableWeeklyHours[Assignee])
 * LeftForFixes = TotalFocusTime - TotalAllocated
 */
export interface RoleKPIs {
  role: string;
  totalFocusTime: number;
  totalPlannable: number;
  totalAllocated: number;
  leftForFixes: number;
}

export function calculateRoleKPIs(
  role: string,
  resources: Resource[],
  assignments: Assignment[],
  weeks: Week[]
): RoleKPIs {
  const roleResources = resources.filter((r) => r.role === role);
  const weeksPlanned = weeks.length;

  let totalFocusTime = 0;
  let totalPlannable = 0;
  let totalAllocated = 0;

  for (const resource of roleResources) {
    const hours = calculateResourceHours(resource);
    totalFocusTime += hours.focusWeeklyHours * weeksPlanned;
    totalPlannable += hours.plannableWeeklyHours * weeksPlanned;

    // Calculate allocated hours for this resource
    const resourceAssignments = assignments.filter(
      (a) => a.assigneeId === resource.id
    );
    for (const assignment of resourceAssignments) {
      totalAllocated += calculateAllocatedHours(assignment, resource, weeks);
    }
  }

  return {
    role,
    totalFocusTime,
    totalPlannable,
    totalAllocated,
    leftForFixes: totalFocusTime - totalAllocated,
  };
}
