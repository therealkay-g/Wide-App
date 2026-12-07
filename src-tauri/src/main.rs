#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use base64::{engine::general_purpose::STANDARD, Engine as _};
use serde::Serialize;
use std::io::Write;
use std::net::{TcpStream, ToSocketAddrs};
use std::process::Command;
use std::time::Duration;

#[derive(Serialize)]
struct PrinterInfo {
    name: String,
    address: String,
    #[serde(rename = "adapterType")]
    adapter_type: String,
}

#[tauri::command]
fn list_printers() -> Result<Vec<PrinterInfo>, String> {
    #[cfg(target_os = "windows")]
    {
        let output = Command::new("powershell")
            .args(["-NoProfile", "-Command", "Get-Printer | Select-Object -ExpandProperty Name"])
            .output()
            .map_err(|e| format!("Impossible de lister les imprimantes Windows: {}", e))?;
        let text = String::from_utf8_lossy(&output.stdout);
        let printers = text
            .lines()
            .map(|l| l.trim())
            .filter(|l| !l.is_empty())
            .map(|name| PrinterInfo {
                name: name.to_string(),
                address: name.to_string(),
                adapter_type: "windows_tauri".to_string(),
            })
            .collect();
        Ok(printers)
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(vec![])
    }
}

#[tauri::command]
fn print_tcp_escpos(host: String, port: u16, data_base64: String) -> Result<(), String> {
    let bytes = STANDARD
        .decode(data_base64)
        .map_err(|e| format!("Base64 invalide: {}", e))?;
    let addr = format!("{}:{}", host, port)
        .to_socket_addrs()
        .map_err(|e| format!("Adresse imprimante invalide: {}", e))?
        .next()
        .ok_or_else(|| "Adresse introuvable".to_string())?;
    let mut stream = TcpStream::connect_timeout(&addr, Duration::from_secs(5))
        .map_err(|e| format!("Connexion imprimante TCP impossible: {}", e))?;
    stream
        .write_all(&bytes)
        .map_err(|e| format!("Échec d'envoi ESC/POS: {}", e))?;
    stream.flush().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn print_raw_escpos(printer_name: String, data_base64: String) -> Result<(), String> {
    let bytes = STANDARD
        .decode(data_base64)
        .map_err(|e| format!("Base64 invalide: {}", e))?;
    let mut tmp_path = std::env::temp_dir();
    tmp_path.push("wide_escpos_job.bin");
    std::fs::write(&tmp_path, &bytes).map_err(|e| format!("Écriture spooler impossible: {}", e))?;

    #[cfg(target_os = "windows")]
    {
        let dest = format!("\\\\localhost\\{}", printer_name);
        let status = Command::new("cmd")
            .args(["/C", "copy", "/B", tmp_path.to_str().unwrap_or(""), &dest])
            .status()
            .map_err(|e| format!("Erreur envoi vers imprimante Windows: {}", e))?;
        if !status.success() {
            return Err("L'envoi brut vers l'imprimante Windows a échoué (vérifiez le partage ou utilisez TCP 9100).".to_string());
        }
    }
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            list_printers,
            print_tcp_escpos,
            print_raw_escpos
        ])
        .run(tauri::generate_context!())
        .expect("Erreur au démarrage de WIDE V3 Tauri");
}
