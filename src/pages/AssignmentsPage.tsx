import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useStore } from '../app/store';
import { calculateAllocatedHours } from '../app/calc';
import type { Project, Assignment, Resource } from '../app/types';

export default function AssignmentsPage() {
  const { projects, resources, assignments, weeks, addProject, updateProject, deleteProject, addAssignment, updateAssignment, deleteAssignment } = useStore();
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newProject, setNewProject] = useState<Partial<Project>>({
    name: '',
    status: 'Active',
    category: 'Feature',
    notes: '',
  });

  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [newAssignment, setNewAssignment] = useState<Partial<Assignment>>({
    projectId: '',
    assigneeId: '',
    function: '',
    weeksEffortEst: 0,
    startWeekId: weeks[0]?.id || '',
    endWeekId: weeks[weeks.length - 1]?.id || '',
    allocPercent: 0.5,
  });

  const handleAddProject = () => {
    if (newProject.name) {
      addProject({
        name: newProject.name,
        status: newProject.status || 'Active',
        category: newProject.category || 'Feature',
        notes: newProject.notes,
      });
      setNewProject({ name: '', status: 'Active', category: 'Feature', notes: '' });
      setProjectDialogOpen(false);
    }
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setNewProject(project);
    setProjectDialogOpen(true);
  };

  const handleUpdateProject = () => {
    if (editingProject && newProject.name) {
      updateProject(editingProject.id, newProject);
      setProjectDialogOpen(false);
      setEditingProject(null);
      setNewProject({ name: '', status: 'Active', category: 'Feature', notes: '' });
    }
  };

  const handleAddAssignment = () => {
    if (!newAssignment.projectId || !newAssignment.assigneeId) {
      alert('Project and Assignee are required');
      return;
    }

    const startWeekId = newAssignment.startWeekId || weeks[0]?.id || '';
    const endWeekId = newAssignment.endWeekId || weeks[weeks.length - 1]?.id || '';

    if (startWeekId > endWeekId) {
      alert('Start week must be before or equal to end week');
      return;
    }

    const allocPercent = newAssignment.allocPercent || 0.5;
    if (allocPercent < 0 || allocPercent > 1) {
      alert('Allocation percentage must be between 0 and 1');
      return;
    }

    addAssignment({
      projectId: newAssignment.projectId,
      assigneeId: newAssignment.assigneeId,
      function: newAssignment.function || '',
      weeksEffortEst: newAssignment.weeksEffortEst || 0,
      startWeekId,
      endWeekId,
      allocPercent,
    });
    setNewAssignment({
      projectId: '',
      assigneeId: '',
      function: '',
      weeksEffortEst: 0,
      startWeekId: weeks[0]?.id || '',
      endWeekId: weeks[weeks.length - 1]?.id || '',
      allocPercent: 0.5,
    });
    setAssignmentDialogOpen(false);
  };

  const handleEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setNewAssignment(assignment);
    setAssignmentDialogOpen(true);
  };

  const handleUpdateAssignment = () => {
    if (!editingAssignment || !newAssignment.projectId || !newAssignment.assigneeId) {
      alert('Project and Assignee are required');
      return;
    }

    const startWeekId = newAssignment.startWeekId || weeks[0]?.id || '';
    const endWeekId = newAssignment.endWeekId || weeks[weeks.length - 1]?.id || '';

    if (startWeekId > endWeekId) {
      alert('Start week must be before or equal to end week');
      return;
    }

    const allocPercent = newAssignment.allocPercent || 0.5;
    if (allocPercent < 0 || allocPercent > 1) {
      alert('Allocation percentage must be between 0 and 1');
      return;
    }

    updateAssignment(editingAssignment.id, newAssignment);
    setAssignmentDialogOpen(false);
    setEditingAssignment(null);
    setNewAssignment({
      projectId: '',
      assigneeId: '',
      function: '',
      weeksEffortEst: 0,
      startWeekId: weeks[0]?.id || '',
      endWeekId: weeks[weeks.length - 1]?.id || '',
      allocPercent: 0.5,
    });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Assignments
      </Typography>

      {/* Projects Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Projects</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingProject(null);
              setNewProject({ name: '', status: 'Active', category: 'Feature', notes: '' });
              setProjectDialogOpen(true);
            }}
          >
            Add Project
          </Button>
        </Box>
        <Grid container spacing={2}>
          {projects.map((project) => (
            <Grid item xs={12} md={6} key={project.id}>
              <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle1">{project.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {project.category} • {project.status}
                  </Typography>
                  {project.notes && (
                    <Typography variant="body2" color="text.secondary">
                      {project.notes}
                    </Typography>
                  )}
                </Box>
                <Box>
                  <IconButton size="small" onClick={() => handleEditProject(project)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => deleteProject(project.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Assignments Table */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Assignments</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingAssignment(null);
              setNewAssignment({
                projectId: '',
                assigneeId: '',
                function: '',
                weeksEffortEst: 0,
                startWeekId: weeks[0]?.id || '',
                endWeekId: weeks[weeks.length - 1]?.id || '',
                allocPercent: 0.5,
              });
              setAssignmentDialogOpen(true);
            }}
          >
            Add Assignment
          </Button>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Project</TableCell>
                <TableCell>Assignee</TableCell>
                <TableCell>Function</TableCell>
                <TableCell>Weeks Est.</TableCell>
                <TableCell>Start Week</TableCell>
                <TableCell>End Week</TableCell>
                <TableCell>Alloc %</TableCell>
                <TableCell>Total Hours</TableCell>
                {weeks.slice(0, 10).map((week) => (
                  <TableCell key={week.id} sx={{ minWidth: 80 }}>
                    {week.label.split(' - ')[0]}
                  </TableCell>
                ))}
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assignments.map((assignment) => {
                const project = projects.find((p) => p.id === assignment.projectId);
                const resource = resources.find((r) => r.id === assignment.assigneeId);
                const totalHours = resource
                  ? calculateAllocatedHours(assignment, resource, weeks)
                  : 0;

                return (
                  <TableRow key={assignment.id}>
                    <TableCell>{project?.name || 'Unknown'}</TableCell>
                    <TableCell>{resource?.name || 'Unknown'}</TableCell>
                    <TableCell>{assignment.function}</TableCell>
                    <TableCell>{assignment.weeksEffortEst}</TableCell>
                    <TableCell>
                      {weeks.find((w) => w.id === assignment.startWeekId)?.label.split(' - ')[0] || assignment.startWeekId}
                    </TableCell>
                    <TableCell>
                      {weeks.find((w) => w.id === assignment.endWeekId)?.label.split(' - ')[0] || assignment.endWeekId}
                    </TableCell>
                    <TableCell>{(assignment.allocPercent * 100).toFixed(0)}%</TableCell>
                    <TableCell>{totalHours.toFixed(1)}h</TableCell>
                    {weeks.slice(0, 10).map((week) => {
                      const isActive =
                        assignment.startWeekId <= week.id && week.id <= assignment.endWeekId;
                      return (
                        <TableCell key={week.id}>
                          {isActive ? (assignment.allocPercent * 100).toFixed(0) + '%' : '-'}
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleEditAssignment(assignment)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteAssignment(assignment.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Project Dialog */}
      <Dialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingProject ? 'Edit Project' : 'Add Project'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={newProject.status || 'Active'}
                  label="Status"
                  onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="On Hold">On Hold</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={newProject.category || 'Feature'}
                  label="Category"
                  onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                >
                  <MenuItem value="Feature">Feature</MenuItem>
                  <MenuItem value="Foundation">Foundation</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={3}
                value={newProject.notes || ''}
                onChange={(e) => setNewProject({ ...newProject, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProjectDialogOpen(false)}>Cancel</Button>
          <Button onClick={editingProject ? handleUpdateProject : handleAddProject} variant="contained">
            {editingProject ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assignment Dialog */}
      <Dialog open={assignmentDialogOpen} onClose={() => setAssignmentDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingAssignment ? 'Edit Assignment' : 'Add Assignment'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={projects}
                getOptionLabel={(option) => option.name}
                value={projects.find((p) => p.id === newAssignment.projectId) || null}
                onChange={(_, value) => setNewAssignment({ ...newAssignment, projectId: value?.id || '' })}
                renderInput={(params) => <TextField {...params} label="Project" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={resources}
                getOptionLabel={(option) => option.name}
                value={resources.find((r) => r.id === newAssignment.assigneeId) || null}
                onChange={(_, value) => setNewAssignment({ ...newAssignment, assigneeId: value?.id || '' })}
                renderInput={(params) => <TextField {...params} label="Assignee" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Function"
                value={newAssignment.function}
                onChange={(e) => setNewAssignment({ ...newAssignment, function: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Weeks Effort Est."
                type="number"
                value={newAssignment.weeksEffortEst}
                onChange={(e) => setNewAssignment({ ...newAssignment, weeksEffortEst: parseFloat(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Start Week</InputLabel>
                <Select
                  value={newAssignment.startWeekId}
                  label="Start Week"
                  onChange={(e) => setNewAssignment({ ...newAssignment, startWeekId: e.target.value })}
                >
                  {weeks.map((week) => (
                    <MenuItem key={week.id} value={week.id}>
                      {week.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>End Week</InputLabel>
                <Select
                  value={newAssignment.endWeekId}
                  label="End Week"
                  onChange={(e) => setNewAssignment({ ...newAssignment, endWeekId: e.target.value })}
                >
                  {weeks.map((week) => (
                    <MenuItem key={week.id} value={week.id}>
                      {week.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Allocation %"
                type="number"
                value={(newAssignment.allocPercent || 0) * 100}
                onChange={(e) => setNewAssignment({ ...newAssignment, allocPercent: (parseFloat(e.target.value) || 0) / 100 })}
                inputProps={{ min: 0, max: 100, step: 1 }}
                helperText="Percentage of plannable time allocated (0-100%)"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignmentDialogOpen(false)}>Cancel</Button>
          <Button onClick={editingAssignment ? handleUpdateAssignment : handleAddAssignment} variant="contained">
            {editingAssignment ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
