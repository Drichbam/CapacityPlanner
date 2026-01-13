use serde::{Deserialize, Serialize};

pub type UUID = String;
pub type ISODate = String;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Settings {
    #[serde(rename = "startDate")]
    pub start_date: ISODate,
    #[serde(rename = "weeksPlanned")]
    pub weeks_planned: u32,
    #[serde(rename = "stdWeekHoursDefault")]
    pub std_week_hours_default: f64,
    #[serde(rename = "globalFocusTime")]
    pub global_focus_time: f64,
    #[serde(rename = "sicknessPct", skip_serializing_if = "Option::is_none")]
    pub sickness_pct: Option<f64>,
    #[serde(rename = "meetingsPct", skip_serializing_if = "Option::is_none")]
    pub meetings_pct: Option<f64>,
    #[serde(rename = "coordinationPct", skip_serializing_if = "Option::is_none")]
    pub coordination_pct: Option<f64>,
    #[serde(rename = "unplannedFixesPct", skip_serializing_if = "Option::is_none")]
    pub unplanned_fixes_pct: Option<f64>,
    #[serde(rename = "plannedWorkPct", skip_serializing_if = "Option::is_none")]
    pub planned_work_pct: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Quarter {
    Q1,
    Q2,
    Q3,
    Q4,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Week {
    pub id: ISODate,
    pub index: u32,
    pub year: u32,
    pub quarter: Quarter,
    pub label: String,
    pub start: ISODate,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ResourceType {
    Employee,
    Placeholder,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Resource {
    pub id: UUID,
    pub name: String,
    pub title: String,
    pub role: String,
    #[serde(rename = "type")]
    pub resource_type: ResourceType,
    #[serde(rename = "stdWeekHours")]
    pub std_week_hours: f64,
    #[serde(rename = "focusTime")]
    pub focus_time: f64,
    #[serde(rename = "plannableShare")]
    pub plannable_share: f64,
    #[serde(rename = "bufferForFixes")]
    pub buffer_for_fixes: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub id: UUID,
    pub name: String,
    pub status: String,
    pub category: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Assignment {
    pub id: UUID,
    #[serde(rename = "projectId")]
    pub project_id: UUID,
    #[serde(rename = "assigneeId")]
    pub assignee_id: UUID,
    pub function: String,
    #[serde(rename = "weeksEffortEst")]
    pub weeks_effort_est: f64,
    #[serde(rename = "startWeekId")]
    pub start_week_id: ISODate,
    #[serde(rename = "endWeekId")]
    pub end_week_id: ISODate,
    #[serde(rename = "allocPercent")]
    pub alloc_percent: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlanMeta {
    pub name: String,
    #[serde(rename = "createdAt")]
    pub created_at: ISODate,
    #[serde(rename = "updatedAt")]
    pub updated_at: ISODate,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub author: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlanDTO {
    #[serde(rename = "schemaVersion")]
    pub schema_version: String,
    pub meta: PlanMeta,
    pub settings: Settings,
    pub weeks: Vec<Week>,
    pub resources: Vec<Resource>,
    pub projects: Vec<Project>,
    pub assignments: Vec<Assignment>,
}
