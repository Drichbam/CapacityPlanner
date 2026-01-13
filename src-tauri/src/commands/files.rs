use std::fs::File;
use std::io::{Read, Write};
use zip::ZipArchive;
use zip::write::FileOptions;

use crate::domain::schema::PlanDTO;

#[tauri::command]
pub fn open_plan(path: String) -> Result<PlanDTO, String> {
    let file = File::open(&path).map_err(|e| format!("Failed to open file: {}", e))?;
    let mut archive = ZipArchive::new(file).map_err(|e| format!("Failed to read zip: {}", e))?;

    // Read meta.json
    let mut meta_file = archive
        .by_name("meta.json")
        .map_err(|_| "meta.json not found in archive")?;
    let mut meta_json = String::new();
    meta_file
        .read_to_string(&mut meta_json)
        .map_err(|e| format!("Failed to read meta.json: {}", e))?;

    // Read settings.json
    let mut settings_file = archive
        .by_name("settings.json")
        .map_err(|_| "settings.json not found in archive")?;
    let mut settings_json = String::new();
    settings_file
        .read_to_string(&mut settings_json)
        .map_err(|e| format!("Failed to read settings.json: {}", e))?;

    // Read weeks.json
    let mut weeks_file = archive
        .by_name("weeks.json")
        .map_err(|_| "weeks.json not found in archive")?;
    let mut weeks_json = String::new();
    weeks_file
        .read_to_string(&mut weeks_json)
        .map_err(|e| format!("Failed to read weeks.json: {}", e))?;

    // Read resources.json
    let mut resources_file = archive
        .by_name("resources.json")
        .map_err(|_| "resources.json not found in archive")?;
    let mut resources_json = String::new();
    resources_file
        .read_to_string(&mut resources_json)
        .map_err(|e| format!("Failed to read resources.json: {}", e))?;

    // Read projects.json
    let mut projects_file = archive
        .by_name("projects.json")
        .map_err(|_| "projects.json not found in archive")?;
    let mut projects_json = String::new();
    projects_file
        .read_to_string(&mut projects_json)
        .map_err(|e| format!("Failed to read projects.json: {}", e))?;

    // Read assignments.json
    let mut assignments_file = archive
        .by_name("assignments.json")
        .map_err(|_| "assignments.json not found in archive")?;
    let mut assignments_json = String::new();
    assignments_file
        .read_to_string(&mut assignments_json)
        .map_err(|e| format!("Failed to read assignments.json: {}", e))?;

    // Deserialize
    let meta: serde_json::Value = serde_json::from_str(&meta_json)
        .map_err(|e| format!("Failed to parse meta.json: {}", e))?;
    let settings: crate::domain::schema::Settings = serde_json::from_str(&settings_json)
        .map_err(|e| format!("Failed to parse settings.json: {}", e))?;
    let weeks: Vec<crate::domain::schema::Week> = serde_json::from_str(&weeks_json)
        .map_err(|e| format!("Failed to parse weeks.json: {}", e))?;
    let resources: Vec<crate::domain::schema::Resource> = serde_json::from_str(&resources_json)
        .map_err(|e| format!("Failed to parse resources.json: {}", e))?;
    let projects: Vec<crate::domain::schema::Project> = serde_json::from_str(&projects_json)
        .map_err(|e| format!("Failed to parse projects.json: {}", e))?;
    let assignments: Vec<crate::domain::schema::Assignment> = serde_json::from_str(&assignments_json)
        .map_err(|e| format!("Failed to parse assignments.json: {}", e))?;

    Ok(PlanDTO {
        schema_version: "1.0.0".to_string(),
        meta: crate::domain::schema::PlanMeta {
            name: meta["name"]
                .as_str()
                .unwrap_or("Untitled Plan")
                .to_string(),
            created_at: meta["createdAt"]
                .as_str()
                .unwrap_or("")
                .to_string(),
            updated_at: meta["updatedAt"]
                .as_str()
                .unwrap_or("")
                .to_string(),
            author: meta["author"].as_str().map(|s| s.to_string()),
            notes: meta["notes"].as_str().map(|s| s.to_string()),
        },
        settings,
        weeks,
        resources,
        projects,
        assignments,
    })
}

#[tauri::command]
pub fn save_plan(plan: PlanDTO, path: String) -> Result<(), String> {
    let file = File::create(&path).map_err(|e| format!("Failed to create file: {}", e))?;
    let mut zip = zip::ZipWriter::new(std::io::BufWriter::new(file));
    let options = FileOptions::default();

    // Write meta.json
    let meta_json = serde_json::json!({
        "name": plan.meta.name,
        "createdAt": plan.meta.created_at,
        "updatedAt": plan.meta.updated_at,
        "author": plan.meta.author,
        "notes": plan.meta.notes,
    });
    zip.start_file("meta.json", options)
        .map_err(|e| format!("Failed to write meta.json: {}", e))?;
    zip.write_all(meta_json.to_string().as_bytes())
        .map_err(|e| format!("Failed to write meta.json content: {}", e))?;

    // Write settings.json
    let settings_json = serde_json::to_string(&plan.settings)
        .map_err(|e| format!("Failed to serialize settings: {}", e))?;
    zip.start_file("settings.json", options)
        .map_err(|e| format!("Failed to write settings.json: {}", e))?;
    zip.write_all(settings_json.as_bytes())
        .map_err(|e| format!("Failed to write settings.json content: {}", e))?;

    // Write weeks.json
    let weeks_json = serde_json::to_string(&plan.weeks)
        .map_err(|e| format!("Failed to serialize weeks: {}", e))?;
    zip.start_file("weeks.json", options)
        .map_err(|e| format!("Failed to write weeks.json: {}", e))?;
    zip.write_all(weeks_json.as_bytes())
        .map_err(|e| format!("Failed to write weeks.json content: {}", e))?;

    // Write resources.json
    let resources_json = serde_json::to_string(&plan.resources)
        .map_err(|e| format!("Failed to serialize resources: {}", e))?;
    zip.start_file("resources.json", options)
        .map_err(|e| format!("Failed to write resources.json: {}", e))?;
    zip.write_all(resources_json.as_bytes())
        .map_err(|e| format!("Failed to write resources.json content: {}", e))?;

    // Write projects.json
    let projects_json = serde_json::to_string(&plan.projects)
        .map_err(|e| format!("Failed to serialize projects: {}", e))?;
    zip.start_file("projects.json", options)
        .map_err(|e| format!("Failed to write projects.json: {}", e))?;
    zip.write_all(projects_json.as_bytes())
        .map_err(|e| format!("Failed to write projects.json content: {}", e))?;

    // Write assignments.json
    let assignments_json = serde_json::to_string(&plan.assignments)
        .map_err(|e| format!("Failed to serialize assignments: {}", e))?;
    zip.start_file("assignments.json", options)
        .map_err(|e| format!("Failed to write assignments.json: {}", e))?;
    zip.write_all(assignments_json.as_bytes())
        .map_err(|e| format!("Failed to write assignments.json content: {}", e))?;

    zip.finish().map_err(|e| format!("Failed to finalize zip: {}", e))?;

    Ok(())
}
