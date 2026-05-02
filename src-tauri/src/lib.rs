use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use tauri_plugin_store::StoreBuilder;

const RECENT_FILES_KEY: &str = "recent_files";
const MAX_RECENT_FILES: usize = 10;
const STORE_FILENAME: &str = "editor_store.bin";

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct RecentFile {
    pub path: String,
    pub name: String,
}

#[tauri::command]
async fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read file: {}", e))
}

#[tauri::command]
async fn write_file(path: String, contents: String) -> Result<(), String> {
    fs::write(&path, contents)
        .map_err(|e| format!("Failed to write file: {}", e))
}

#[tauri::command]
async fn add_recent_file(app: tauri::AppHandle, path: String) -> Result<(), String> {
    let name = Path::new(&path)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("Unknown")
        .to_string();

    let store = StoreBuilder::new(&app, STORE_FILENAME)
        .build()
        .map_err(|e| e.to_string())?;

    let mut recent_files: Vec<RecentFile> = store
        .get(RECENT_FILES_KEY)
        .and_then(|v| serde_json::from_value(v).ok())
        .unwrap_or_default();

    recent_files.retain(|f| f.path != path);
    recent_files.insert(0, RecentFile { path, name });
    recent_files.truncate(MAX_RECENT_FILES);

    store
        .set(RECENT_FILES_KEY, serde_json::to_value(&recent_files).unwrap());
    store.save().map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
async fn get_recent_files(app: tauri::AppHandle) -> Result<Vec<RecentFile>, String> {
    let store = StoreBuilder::new(&app, STORE_FILENAME)
        .build()
        .map_err(|e| e.to_string())?;

    let recent_files: Vec<RecentFile> = store
        .get(RECENT_FILES_KEY)
        .and_then(|v| serde_json::from_value(v).ok())
        .unwrap_or_default();

    Ok(recent_files)
}

#[tauri::command]
async fn remove_recent_file(app: tauri::AppHandle, path: String) -> Result<(), String> {
    let store = StoreBuilder::new(&app, STORE_FILENAME)
        .build()
        .map_err(|e| e.to_string())?;

    let mut recent_files: Vec<RecentFile> = store
        .get(RECENT_FILES_KEY)
        .and_then(|v| serde_json::from_value(v).ok())
        .unwrap_or_default();

    recent_files.retain(|f| f.path != path);

    store
        .set(RECENT_FILES_KEY, serde_json::to_value(&recent_files).unwrap());
    store.save().map_err(|e| e.to_string())?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            read_file,
            write_file,
            add_recent_file,
            get_recent_files,
            remove_recent_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
