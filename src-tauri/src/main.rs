// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod domain;

use commands::files;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            files::open_plan,
            files::save_plan,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
