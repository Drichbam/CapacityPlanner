import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Box,
} from '@mui/material';
import { invoke } from '@tauri-apps/api/tauri';
import { open, save } from '@tauri-apps/api/dialog';
import { useStore } from '../app/store';
import type { PlanDTO } from '../app/types';

interface LayoutProps {
  currentTab: number;
  onTabChange: (value: number) => void;
  children: React.ReactNode;
}

export default function Layout({ currentTab, onTabChange, children }: LayoutProps) {
  const { loadPlan, resetPlan, settings, resources, projects, assignments, weeks } = useStore();

  const handleNew = () => {
    if (window.confirm('Create a new plan? All unsaved changes will be lost.')) {
      resetPlan();
    }
  };

  const handleOpen = async () => {
    try {
      const selected = await open({
        filters: [{ name: 'Capacity Plan', extensions: ['capplan'] }],
        multiple: false,
      });

      if (selected && typeof selected === 'string') {
        const plan = await invoke<PlanDTO>('open_plan', { path: selected });
        loadPlan(plan);
      }
    } catch (error) {
      console.error('Failed to open plan:', error);
      alert(`Failed to open plan: ${error}`);
    }
  };

  const handleSave = async () => {
    try {
      const selected = await save({
        filters: [{ name: 'Capacity Plan', extensions: ['capplan'] }],
        defaultPath: 'plan.capplan',
      });

      if (selected && typeof selected === 'string') {
        const plan: PlanDTO = {
          schemaVersion: '1.0.0',
          meta: {
            name: 'My Capacity Plan',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          settings,
          weeks,
          resources,
          projects,
          assignments,
        };

        await invoke('save_plan', { plan, path: selected });
        alert('Plan saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save plan:', error);
      alert(`Failed to save plan: ${error}`);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 0, mr: 4 }}>
            Capacity Planner
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mr: 2 }}>
            <Typography
              variant="body2"
              sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={handleNew}
            >
              New
            </Typography>
            <Typography
              variant="body2"
              sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={handleOpen}
            >
              Open
            </Typography>
            <Typography
              variant="body2"
              sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={handleSave}
            >
              Save
            </Typography>
          </Box>
          <Tabs
            value={currentTab}
            onChange={(_, newValue) => onTabChange(newValue)}
            textColor="inherit"
            indicatorColor="secondary"
          >
            <Tab label="Settings" />
            <Tab label="Resources" />
            <Tab label="Assignments" />
          </Tabs>
        </Toolbar>
      </AppBar>
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        {children}
      </Box>
    </Box>
  );
}
