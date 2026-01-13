# Capacity Planner

A desktop application for planning and visualizing team capacity across weeks by allocating people to projects. Built with Tauri + React + TypeScript.

## Features

- **Settings**: Configure planning parameters, start date, weeks planned, and global defaults
- **Resources**: Manage team members with roles, hours, and capacity settings
- **Assignments**: Allocate resources to projects with weekly allocation percentages
- **Calculations**: Automatic calculation of focus hours, plannable hours, and allocated totals
- **File I/O**: Save and load plans in `.capplan` format (zip of JSON files)

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- Rust (latest stable)
- pnpm (or npm/yarn)

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Install Rust dependencies (automatically handled by Cargo):
```bash
cd src-tauri
cargo build
```

### Development

Run the development server:
```bash
pnpm tauri dev
```

### Build

Build the application:
```bash
pnpm tauri build
```

## Usage

1. **Settings Tab**: Configure your planning parameters
   - Set start date and number of weeks
   - Configure standard week hours and global focus time
   - Adjust percentages for meetings, coordination, fixes, etc.

2. **Resources Tab**: Add and manage team members
   - Add resources with name, role, and capacity settings
   - Edit inline by clicking on cells
   - View derived hours (Focus, Plannable, Fixes)
   - See role-based KPIs

3. **Assignments Tab**: Create projects and assign resources
   - Add projects with status and category
   - Create assignments linking projects to resources
   - Set allocation percentages and date ranges
   - View weekly allocation grid

## File Format

Plans are saved as `.capplan` files, which are ZIP archives containing:
- `meta.json`: Plan metadata
- `settings.json`: Settings configuration
- `weeks.json`: Generated weeks
- `resources.json`: Resource definitions
- `projects.json`: Project definitions
- `assignments.json`: Assignment definitions

## Calculations

The app calculates:
- **Focus Weekly Hours** = Standard Week Hours × Focus Time
- **Plannable Weekly Hours** = Standard Week Hours × Plannable Share
- **Fixes Weekly Hours** = Standard Week Hours × Buffer for Fixes
- **Allocated Total Hours** = Overlap Weeks × Allocation % × Plannable Weekly Hours

## License

MIT
