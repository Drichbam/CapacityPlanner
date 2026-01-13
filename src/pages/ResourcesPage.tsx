import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useStore } from '../app/store';
import { calculateResourceHours } from '../app/calc';
import { selectResourceKPIs } from '../app/selectors';
import type { Resource, ResourceType } from '../app/types';

export default function ResourcesPage() {
  const { resources, projects, assignments, weeks, addResource, updateResource, deleteResource } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newResource, setNewResource] = useState<Partial<Resource>>({
    name: '',
    title: '',
    role: '',
    type: 'Employee',
    stdWeekHours: 40,
    focusTime: 0.6,
    plannableShare: 0.4,
    bufferForFixes: 0.2,
  });

  const roleKPIs = selectResourceKPIs(resources, assignments, weeks);

  const handleAdd = () => {
    if (!newResource.name || !newResource.role) {
      alert('Name and Role are required');
      return;
    }

    // Check for duplicate names
    if (resources.some((r) => r.name === newResource.name)) {
      alert('A resource with this name already exists');
      return;
    }

    // Validate percentages
    const focusTime = newResource.focusTime || 0.6;
    const plannableShare = newResource.plannableShare || 0.4;
    const bufferForFixes = newResource.bufferForFixes || 0.2;

    if (focusTime < 0 || focusTime > 1) {
      alert('Focus Time must be between 0 and 1');
      return;
    }
    if (plannableShare < 0 || plannableShare > 1) {
      alert('Plannable Share must be between 0 and 1');
      return;
    }
    if (bufferForFixes < 0 || bufferForFixes > 1) {
      alert('Buffer for Fixes must be between 0 and 1');
      return;
    }

    addResource({
      name: newResource.name,
      title: newResource.title || '',
      role: newResource.role,
      type: (newResource.type || 'Employee') as ResourceType,
      stdWeekHours: newResource.stdWeekHours || 40,
      focusTime,
      plannableShare,
      bufferForFixes,
    });
    setNewResource({
      name: '',
      title: '',
      role: '',
      type: 'Employee',
      stdWeekHours: 40,
      focusTime: 0.6,
      plannableShare: 0.4,
      bufferForFixes: 0.2,
    });
  };

  const handleUpdate = (id: string, field: keyof Resource, value: any) => {
    // Validate name uniqueness if updating name
    if (field === 'name' && resources.some((r) => r.id !== id && r.name === value)) {
      alert('A resource with this name already exists');
      return;
    }

    // Validate percentages
    if (field === 'focusTime' && (value < 0 || value > 1)) {
      alert('Focus Time must be between 0 and 1');
      return;
    }
    if (field === 'plannableShare' && (value < 0 || value > 1)) {
      alert('Plannable Share must be between 0 and 1');
      return;
    }
    if (field === 'bufferForFixes' && (value < 0 || value > 1)) {
      alert('Buffer for Fixes must be between 0 and 1');
      return;
    }

    updateResource(id, { [field]: value });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Resources
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Add New Resource
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              size="small"
              label="Name"
              value={newResource.name}
              onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              size="small"
              label="Title"
              value={newResource.title}
              onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              size="small"
              label="Role"
              value={newResource.role}
              onChange={(e) => setNewResource({ ...newResource, role: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={newResource.type || 'Employee'}
                label="Type"
                onChange={(e) => setNewResource({ ...newResource, type: e.target.value as ResourceType })}
              >
                <MenuItem value="Employee">Employee</MenuItem>
                <MenuItem value="Placeholder">Placeholder</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={1}>
            <TextField
              fullWidth
              size="small"
              label="SWH"
              type="number"
              value={newResource.stdWeekHours}
              onChange={(e) => setNewResource({ ...newResource, stdWeekHours: parseFloat(e.target.value) || 40 })}
            />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button variant="contained" onClick={handleAdd} startIcon={<AddIcon />}>
              Add
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Std Week Hours</TableCell>
                <TableCell>Focus Time</TableCell>
                <TableCell>Plannable Share</TableCell>
                <TableCell>Buffer for Fixes</TableCell>
                <TableCell>Focus Weekly Hours</TableCell>
                <TableCell>Plannable Weekly Hours</TableCell>
                <TableCell>Fixes Weekly Hours</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {resources.map((resource) => {
                const hours = calculateResourceHours(resource);
                const isEditing = editingId === resource.id;

                return (
                  <TableRow key={resource.id}>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          value={resource.name}
                          onChange={(e) => handleUpdate(resource.id, 'name', e.target.value)}
                          onBlur={() => setEditingId(null)}
                        />
                      ) : (
                        <span
                          onClick={() => setEditingId(resource.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          {resource.name}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          value={resource.title}
                          onChange={(e) => handleUpdate(resource.id, 'title', e.target.value)}
                          onBlur={() => setEditingId(null)}
                        />
                      ) : (
                        resource.title
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          value={resource.role}
                          onChange={(e) => handleUpdate(resource.id, 'role', e.target.value)}
                          onBlur={() => setEditingId(null)}
                        />
                      ) : (
                        resource.role
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <Select
                            value={resource.type}
                            onChange={(e) => handleUpdate(resource.id, 'type', e.target.value)}
                            onBlur={() => setEditingId(null)}
                          >
                            <MenuItem value="Employee">Employee</MenuItem>
                            <MenuItem value="Placeholder">Placeholder</MenuItem>
                          </Select>
                        </FormControl>
                      ) : (
                        resource.type
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          type="number"
                          value={resource.stdWeekHours}
                          onChange={(e) => handleUpdate(resource.id, 'stdWeekHours', parseFloat(e.target.value) || 0)}
                          onBlur={() => setEditingId(null)}
                        />
                      ) : (
                        resource.stdWeekHours
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          type="number"
                          value={resource.focusTime}
                          onChange={(e) => handleUpdate(resource.id, 'focusTime', parseFloat(e.target.value) || 0)}
                          onBlur={() => setEditingId(null)}
                          inputProps={{ min: 0, max: 1, step: 0.01 }}
                        />
                      ) : (
                        (resource.focusTime * 100).toFixed(0) + '%'
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          type="number"
                          value={resource.plannableShare}
                          onChange={(e) => handleUpdate(resource.id, 'plannableShare', parseFloat(e.target.value) || 0)}
                          onBlur={() => setEditingId(null)}
                          inputProps={{ min: 0, max: 1, step: 0.01 }}
                        />
                      ) : (
                        (resource.plannableShare * 100).toFixed(0) + '%'
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          type="number"
                          value={resource.bufferForFixes}
                          onChange={(e) => handleUpdate(resource.id, 'bufferForFixes', parseFloat(e.target.value) || 0)}
                          onBlur={() => setEditingId(null)}
                          inputProps={{ min: 0, max: 1, step: 0.01 }}
                        />
                      ) : (
                        (resource.bufferForFixes * 100).toFixed(0) + '%'
                      )}
                    </TableCell>
                    <TableCell>{hours.focusWeeklyHours.toFixed(1)}</TableCell>
                    <TableCell>{hours.plannableWeeklyHours.toFixed(1)}</TableCell>
                    <TableCell>{hours.fixesWeeklyHours.toFixed(1)}</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteResource(resource.id)}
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

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Role KPIs
        </Typography>
        <Grid container spacing={2}>
          {Object.values(roleKPIs).map((kpi) => (
            <Grid item xs={12} md={6} key={kpi.role}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{kpi.role}</Typography>
                  <Typography>Total Focus Time: {kpi.totalFocusTime.toFixed(1)}h</Typography>
                  <Typography>Total Plannable: {kpi.totalPlannable.toFixed(1)}h</Typography>
                  <Typography>Total Allocated: {kpi.totalAllocated.toFixed(1)}h</Typography>
                  <Typography>Left for Fixes: {kpi.leftForFixes.toFixed(1)}h</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Box>
  );
}
