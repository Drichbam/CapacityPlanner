import JSZip from 'jszip';
import type { PlanDTO } from '../app/types';

/**
 * Reads a .capplan file (zip of JSON parts) from a File object
 */
export async function readCapplanFile(file: File): Promise<PlanDTO> {
  const zip = await JSZip.loadAsync(file);
  
  const metaJson = await zip.file('meta.json')?.async('string');
  const settingsJson = await zip.file('settings.json')?.async('string');
  const weeksJson = await zip.file('weeks.json')?.async('string');
  const resourcesJson = await zip.file('resources.json')?.async('string');
  const projectsJson = await zip.file('projects.json')?.async('string');
  const assignmentsJson = await zip.file('assignments.json')?.async('string');

  if (!metaJson || !settingsJson || !weeksJson || !resourcesJson || !projectsJson || !assignmentsJson) {
    throw new Error('Missing required files in .capplan archive');
  }

  const meta = JSON.parse(metaJson);
  const settings = JSON.parse(settingsJson);
  const weeks = JSON.parse(weeksJson);
  const resources = JSON.parse(resourcesJson);
  const projects = JSON.parse(projectsJson);
  const assignments = JSON.parse(assignmentsJson);

  return {
    schemaVersion: '1.0.0',
    meta: {
      name: meta.name || 'Untitled Plan',
      createdAt: meta.createdAt || new Date().toISOString(),
      updatedAt: meta.updatedAt || new Date().toISOString(),
      author: meta.author,
      notes: meta.notes,
    },
    settings,
    weeks,
    resources,
    projects,
    assignments,
  };
}
