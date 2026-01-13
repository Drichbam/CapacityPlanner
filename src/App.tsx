import { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/Layout';
import SettingsPage from './pages/SettingsPage';
import ResourcesPage from './pages/ResourcesPage';
import AssignmentsPage from './pages/AssignmentsPage';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [currentTab, setCurrentTab] = useState(0);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Layout currentTab={currentTab} onTabChange={setCurrentTab}>
        {currentTab === 0 && <SettingsPage />}
        {currentTab === 1 && <ResourcesPage />}
        {currentTab === 2 && <AssignmentsPage />}
      </Layout>
    </ThemeProvider>
  );
}

export default App;
