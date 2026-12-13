use serde::Serialize;
use std::{
  env,
  path::PathBuf,
  process::{Command, Stdio},
};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioJarvisStatus {
  pub jarvis_active: bool,
  pub jarvis_state: String,
  pub ollama_active: bool,
  pub ollama_state: String,
  pub routing_script_exists: bool,
  pub default_sink: String,
  pub default_source: String,
  pub mic_muted: bool,
  pub output_volume: String,
}

fn home_dir() -> Result<PathBuf, String> {
  env::var_os("HOME")
  .map(PathBuf::from)
  .ok_or_else(|| "Could not resolve HOME directory.".to_string())
}

fn routing_script_path() -> Result<PathBuf, String> {
  Ok(home_dir()?
  .join(".config")
  .join("wehttamsnaps")
  .join("scripts")
  .join("audio-routing.sh"))
}

fn unit_state(user_unit: bool, unit_name: &str) -> (bool, String) {
  let mut cmd = Command::new("systemctl");
  if user_unit {
    cmd.arg("--user");
  }
  match cmd.args(["is-active", unit_name]).output() {
    Ok(out) => {
      let state = String::from_utf8_lossy(&out.stdout).trim().to_string();
      let normalized = if state.is_empty() {
        "unknown".to_string()
      } else {
        state
      };
      (normalized == "active", normalized)
    }
    Err(_) => (false, "unavailable".to_string()),
  }
}

fn wpctl_inspect_name(target: &str) -> String {
  let Ok(out) = Command::new("wpctl").args(["inspect", target]).output() else {
    return "Unavailable".to_string();
  };
  let text = String::from_utf8_lossy(&out.stdout);
  for key in ["node.description = \"", "node.nick = \"", "node.name = \""] {
    if let Some(line) = text.lines().find(|l| l.contains(key)) {
      if let Some((_, rest)) = line.split_once(key) {
        return rest.trim_end_matches('"').to_string();
      }
    }
  }
  "Default Device".to_string()
}

fn wpctl_volume_and_mute(target: &str) -> (String, bool) {
  let Ok(out) = Command::new("wpctl").args(["get-volume", target]).output() else {
    return ("--".to_string(), false);
  };
  let text = String::from_utf8_lossy(&out.stdout).trim().to_string();
  let muted = text.contains("[MUTED]");
  let pct = text
  .split_whitespace()
  .nth(1)
  .and_then(|v| v.parse::<f32>().ok())
  .map(|v| format!("{}%", (v * 100.0).round() as u32))
  .unwrap_or_else(|| "--".to_string());
  (pct, muted)
}

pub fn read_status() -> Result<AudioJarvisStatus, String> {
  let (jarvis_active, jarvis_state) = unit_state(true, "jarvis-voice.service");
  let (ollama_active, ollama_state) = unit_state(false, "ollama.service");
  let routing_script_exists = routing_script_path().map(|p| p.is_file()).unwrap_or(false);

  let default_sink = wpctl_inspect_name("@DEFAULT_AUDIO_SINK@");
  let default_source = wpctl_inspect_name("@DEFAULT_AUDIO_SOURCE@");
  let (output_volume, _) = wpctl_volume_and_mute("@DEFAULT_AUDIO_SINK@");
  let (_, mic_muted) = wpctl_volume_and_mute("@DEFAULT_AUDIO_SOURCE@");

  Ok(AudioJarvisStatus {
    jarvis_active,
     jarvis_state,
     ollama_active,
     ollama_state,
     routing_script_exists,
     default_sink,
     default_source,
     mic_muted,
     output_volume,
  })
}

pub fn set_audio_profile(profile: &str) -> Result<String, String> {
  match profile {
    "gaming" | "desktop" | "music" | "route" => {}
    _ => return Err("Unsupported audio profile. Use gaming, desktop, music, or route.".to_string()),
  }

  let script = routing_script_path()?;
  if !script.is_file() {
    return Err(format!(
      "Audio routing script not found at {}.",
      script.display()
    ));
  }

  let output = Command::new("bash")
  .arg(&script)
  .arg(profile)
  .output()
  .map_err(|e| format!("Failed to run audio-routing.sh: {e}"))?;

  if !output.status.success() {
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
    return Err(if stderr.is_empty() {
      format!("audio-routing.sh exited with status {}", output.status)
    } else {
      stderr
    });
  }

  Ok(format!("Switched PipeWire audio routing to '{profile}'."))
}

pub fn reset_pipewire_audio() -> Result<String, String> {
  let status = Command::new("systemctl")
  .args(["--user", "restart", "pipewire", "wireplumber"])
  .status()
  .map_err(|e| format!("Failed to restart PipeWire/WirePlumber: {e}"))?;

  if !status.success() {
    return Err("systemctl --user restart pipewire wireplumber failed.".to_string());
  }

  if let Ok(script) = routing_script_path() {
    if script.is_file() {
      let _ = Command::new("bash").arg(&script).arg("gaming").status();
    }
  }

  Ok("Restarted PipeWire & WirePlumber and applied gaming routing.".to_string())
}

pub fn toggle_mic_mute() -> Result<AudioJarvisStatus, String> {
  let status = Command::new("wpctl")
  .args(["set-mute", "@DEFAULT_AUDIO_SOURCE@", "toggle"])
  .status()
  .map_err(|e| format!("Failed to toggle microphone mute: {e}"))?;

  if !status.success() {
    return Err("wpctl set-mute failed for default microphone.".to_string());
  }
  read_status()
}

pub fn control_jarvis_service(action: &str) -> Result<AudioJarvisStatus, String> {
  match action {
    "start" | "stop" | "restart" => {}
    _ => return Err("Invalid service action. Use start, stop, or restart.".to_string()),
  }

  let status = Command::new("systemctl")
  .args(["--user", action, "jarvis-voice.service"])
  .status()
  .map_err(|e| format!("Failed to {action} jarvis-voice.service: {e}"))?;

  if !status.success() {
    return Err(format!("systemctl --user {action} jarvis-voice.service failed."));
  }

  read_status()
}

pub fn trigger_jarvis_once() -> Result<String, String> {
  let base = home_dir()?.join("jarvis-voice");
  let py = base.join(".venv").join("bin").join("python");
  let script = base.join("main.py");

  if !py.is_file() || !script.is_file() {
    return Err(format!(
      "J.A.R.V.I.S. voice script not found at {}.",
      script.display()
    ));
  }

  let child = Command::new(&py)
  .arg(&script)
  .arg("--once")
  .current_dir(&base)
  .stdin(Stdio::null())
  .stdout(Stdio::null())
  .stderr(Stdio::null())
  .spawn()
  .map_err(|e| format!("Failed to start J.A.R.V.I.S. single-listen cycle: {e}"))?;

  Ok(format!(
    "Triggered J.A.R.V.I.S. single-listen cycle (PID {}). Speak your command now.",
             child.id()
  ))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn rejects_unknown_audio_profiles_and_service_actions() {
    assert!(set_audio_profile("rm -rf").is_err());
    assert!(control_jarvis_service("enable").is_err());
  }
}
