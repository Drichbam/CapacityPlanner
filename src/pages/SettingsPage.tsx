import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Slider,
} from '@mui/material';
import { useStore } from '../app/store';

export default function SettingsPage() {
  const { settings, weeks, updateSettings } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [validationWarning, setValidationWarning] = useState<string | null>(null);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    // Validate: PlannableShare + BufferForFixes should equal FocusTime
    const plannableShare = localSettings.plannedWorkPct || 0;
    const bufferForFixes = localSettings.unplannedFixesPct || 0;
    const focusTime = localSettings.globalFocusTime;

    if (Math.abs(plannableShare + bufferForFixes - focusTime) > 0.01) {
      setValidationWarning(
        `Warning: Planned Work (${(plannableShare * 100).toFixed(0)}%) + Unplanned Fixes (${(bufferForFixes * 100).toFixed(0)}%) = ${((plannableShare + bufferForFixes) * 100).toFixed(0)}%, but Focus Time is ${(focusTime * 100).toFixed(0)}%`
      );
    } else {
      setValidationWarning(null);
    }
  }, [localSettings]);

  const handleChange = (field: keyof typeof localSettings, value: any) => {
    const updated = { ...localSettings, [field]: value };
    setLocalSettings(updated);
    updateSettings(updated);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={localSettings.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Weeks Planned"
              type="number"
              value={localSettings.weeksPlanned}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 0;
                if (value >= 1 && value <= 104) {
                  handleChange('weeksPlanned', value);
                }
              }}
              inputProps={{ min: 1, max: 104 }}
              error={localSettings.weeksPlanned < 1 || localSettings.weeksPlanned > 104}
              helperText={localSettings.weeksPlanned < 1 || localSettings.weeksPlanned > 104 ? 'Must be between 1 and 104' : ''}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Standard Week Hours"
              type="number"
              value={localSettings.stdWeekHoursDefault}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                if (value >= 1 && value <= 168) {
                  handleChange('stdWeekHoursDefault', value);
                }
              }}
              inputProps={{ min: 1, max: 168, step: 0.5 }}
              error={localSettings.stdWeekHoursDefault < 1 || localSettings.stdWeekHoursDefault > 168}
              helperText={localSettings.stdWeekHoursDefault < 1 || localSettings.stdWeekHoursDefault > 168 ? 'Must be between 1 and 168' : ''}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography gutterBottom>Global Focus Time: {(localSettings.globalFocusTime * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.globalFocusTime}
              onChange={(_, value) => handleChange('globalFocusTime', value)}
              min={0}
              max={1}
              step={0.01}
              marks={[
                { value: 0, label: '0%' },
                { value: 0.5, label: '50%' },
                { value: 1, label: '100%' },
              ]}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Sickness & Holidays: {((localSettings.sicknessPct || 0) * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.sicknessPct || 0}
              onChange={(_, value) => handleChange('sicknessPct', value)}
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Meetings: {((localSettings.meetingsPct || 0) * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.meetingsPct || 0}
              onChange={(_, value) => handleChange('meetingsPct', value)}
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Coordination: {((localSettings.coordinationPct || 0) * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.coordinationPct || 0}
              onChange={(_, value) => handleChange('coordinationPct', value)}
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Unplanned Fixes: {((localSettings.unplannedFixesPct || 0) * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.unplannedFixesPct || 0}
              onChange={(_, value) => handleChange('unplannedFixesPct', value)}
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Planned Work: {((localSettings.plannedWorkPct || 0) * 100).toFixed(0)}%</Typography>
            <Slider
              value={localSettings.plannedWorkPct || 0}
              onChange={(_, value) => handleChange('plannedWorkPct', value)}
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>
        </Grid>

        {validationWarning && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {validationWarning}
          </Alert>
        )}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Generated Weeks Preview
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Index</TableCell>
                <TableCell>Label</TableCell>
                <TableCell>Year</TableCell>
                <TableCell>Quarter</TableCell>
                <TableCell>Start Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {weeks.map((week) => (
                <TableRow key={week.id}>
                  <TableCell>{week.index}</TableCell>
                  <TableCell>{week.label}</TableCell>
                  <TableCell>{week.year}</TableCell>
                  <TableCell>{week.quarter}</TableCell>
                  <TableCell>{week.start}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
