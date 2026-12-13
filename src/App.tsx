import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  AudioLines,
  CheckCircle2,
  Blocks,
  ChevronRight,
  CircleHelp,
  Command,
  Cpu,
  Gamepad2,
  Github,
  LayoutDashboard,
  LoaderCircle,
  Mic,
  MicOff,
  MonitorPlay,
  Sliders,
  PackageOpen,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Terminal,
  Volume2,
  WandSparkles,
  Trash2,
  X,
} from "lucide-react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import logo from "./assets/ws-logo.png";

type ModuleId =
  | "overview"
  | "mod-organizer"
  | "game-library"
  | "app-launcher"
  | "voice-control"
  | "dotfile-sync"
  | "system-tools"
  | "obs" | "audio-jarvis";

type ModuleInfo = {
  id: Exclude<ModuleId, "overview">;
  name: string;
  eyebrow: string;
  description: string;
  icon: typeof PackageOpen;
  accent: "cyan" | "orange" | "violet";
};

const modules: ModuleInfo[] = [
  {
    id: "mod-organizer",
    name: "Mod Organizer 2",
    eyebrow: "PROTON / MODDING",
    description: "Check Arch Linux, Steam, Proton, and MO2 readiness.",
    icon: PackageOpen,
    accent: "cyan",
  },
  {
    id: "game-library",
    name: "Game library",
    eyebrow: "STEAM / GAME LAUNCHER",
    description: "Find installed Steam games and send confirmed launch requests.",
    icon: Gamepad2,
    accent: "orange",
  },
  {
    id: "app-launcher",
    name: "App launcher",
    eyebrow: "WORKSPACE",
    description: "Save favorite app paths locally and launch them with confirmation.",
    icon: Blocks,
    accent: "violet",
  },
  {
    id: "voice-control",
    name: "Ollama assistant",
    eyebrow: "LOCAL AI / OLLAMA",
    description: "Chat with local Ollama models. No microphone or system actions.",
    icon: AudioLines,
    accent: "cyan",
  },
  {
    id: "dotfile-sync",
    name: "Dotfile sync",
    eyebrow: "GITHUB / BACKUP",
    description: "Back up selected home-directory files to GitHub.",
    icon: Github,
    accent: "orange",
  },
  {
    id: "system-tools",
    name: "System tools",
    eyebrow: "LINUX / SHORTCUTS",
    description: "Review local Linux system status with read-only checks.",
    icon: Cpu,
    accent: "violet",
  },
  {
    id: "obs",
    name: "OBS Studio",
    eyebrow: "STREAM / RECORD",
    description: "Switch scenes and toggle streaming or recording over local WebSocket.",
    icon: MonitorPlay,
    accent: "cyan",
  },
{
  id: "audio-jarvis",
  name: "Audio & J.A.R.V.I.S.",
  eyebrow: "PIPEWIRE / VOICE DAEMON",
  description: "Switch gaming/music audio routing, mute mic, and control jarvis-voice.",
  icon: Sliders,
  accent: "orange",
  },
];

const navItems: { id: ModuleId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "mod-organizer", label: "Mod Organizer 2", icon: PackageOpen },
  { id: "game-library", label: "Game library", icon: Gamepad2 },
  { id: "app-launcher", label: "App launcher", icon: Blocks },
  { id: "voice-control", label: "Voice control", icon: AudioLines },
  { id: "dotfile-sync", label: "Dotfile sync", icon: Github },
  { id: "system-tools", label: "System tools", icon: Settings2 },
  { id: "obs", label: "OBS Studio", icon: MonitorPlay },
  { id: "audio-jarvis", label: "Audio & J.A.R.V.I.S.", icon: Sliders },
];

function isControlCenterDesktop() {
  return isTauri() && getCurrentWebview().label === "main";
}

function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        searchInput.current?.focus();
      }
      if (event.key === "Escape" && document.activeElement === searchInput.current) {
        setQuery("");
        searchInput.current?.blur();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const filteredModules = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return modules;
    return modules.filter((module) =>
      `${module.name} ${module.eyebrow} ${module.description}`.toLowerCase().includes(needle),
    );
  }, [query]);

  const activeInfo = modules.find((module) => module.id === activeModule);

  return (
    <div className="app-shell">
      <div className="scanlines" aria-hidden="true" />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <img src={logo} alt="" />
          </div>
          <div>
            <div className="brand-name">WS<span>CC</span></div>
            <div className="brand-caption">CONTROL CENTER</div>
          </div>
          <span className="brand-version">0.1</span>
        </div>

        <div className="nav-label">COMMAND</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              className={`nav-item ${activeModule === id ? "active" : ""}`}
              key={id}
              onClick={() => setActiveModule(id)}
              aria-current={activeModule === id ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {activeModule === id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <div className="status-orb" />
            <div>
              <div className="status-title">UI SHELL READY</div>
              <div className="status-subtitle">LOCAL ONLY · NO PROBES</div>
            </div>
          </div>
          <div className="sidebar-footer">
            <span>BUILD 001</span>
            <span>WS // 2026</span>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>WORKSPACE</span>
            <ChevronRight size={13} />
            <strong>{activeInfo?.name.toUpperCase() ?? "OVERVIEW"}</strong>
          </div>
          <div className="topbar-right">
            <label className="search-box">
              <Search size={15} />
              <input
                ref={searchInput}
                type="search"
                placeholder="Filter modules..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Filter modules"
              />
              {query && (
                <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={13} />
                </button>
              )}
              {!query && <kbd>/</kbd>}
            </label>
            <div className="topbar-divider" />
            <div className="host-pill"><span /> DESKTOP</div>
            <button
              className="help-button"
              aria-label="Return to overview"
              onClick={() => setActiveModule("overview")}
              title="Return to overview"
            >
              <CircleHelp size={17} />
            </button>
          </div>
        </header>

        <div className="content-scroll">
          {activeInfo ? (
            <ModuleView module={activeInfo} onBack={() => setActiveModule("overview")} />
          ) : (
            <Dashboard
              query={query}
              filteredModules={filteredModules}
              onSelect={setActiveModule}
            />
          )}
          <footer className="page-footer">
            <span><Terminal size={12} /> WS CONTROL CENTER <i>/</i> LOCAL WORKSPACE</span>
            <span>DESIGNED FOR YOUR SETUP <Sparkles size={12} /></span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function Dashboard({
  query,
  filteredModules,
  onSelect,
}: {
  query: string;
  filteredModules: ModuleInfo[];
  onSelect: (id: ModuleId) => void;
}) {
  return (
    <div className="dashboard page-enter">
      <div className="page-kicker"><span className="kicker-line" /> PERSONAL WORKSTATION / CONTROL PLANE</div>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-overline"><span className="live-dot" /> SYSTEM INTERFACE // ONLINE</div>
          <h1>Your rig.<br /><span>Your rules.</span></h1>
          <p>
            One command deck for your games, tools, mods, and the setup that makes them yours.
          </p>
          <button className="hero-action" onClick={() => onSelect("mod-organizer")}>
            <Command size={15} />
            <span>OPEN MOD ORGANIZER</span>
            <ArrowUpRight size={15} />
          </button>
          <div className="hero-coordinates">LOCALHOST&nbsp;&nbsp; · &nbsp;&nbsp;LOCAL WORKSPACE</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-ring ring-one" />
          <div className="hero-ring ring-two" />
          <div className="hero-crosshair">+</div>
          <div className="hero-corner corner-tl" />
          <div className="hero-corner corner-br" />
          <img src={logo} alt="" />
          <div className="hero-art-label">WS / CONTROL<br />INTERFACE 001</div>
          <div className="hero-art-index">001</div>
        </div>
        <div className="hero-edge">WSC // LOCAL-FIRST</div>
      </section>

      <section className="status-strip" aria-label="Workspace status">
        <div className="strip-heading"><Activity size={14} /> WORKSPACE STATUS</div>
        <div className="strip-item"><span className="strip-icon cyan"><ShieldCheck size={15} /></span><span>APP SHELL</span><strong>READY</strong></div>
        <div className="strip-item"><span className="strip-icon orange"><Volume2 size={15} /></span><span>INTEGRATIONS</span><strong className="muted-status">NOT CONNECTED</strong></div>
        <div className="strip-end">LOCAL <span>·</span> SAFE MODE</div>
      </section>

      <section className="modules-section">
        <div className="section-heading">
          <div>
            <div className="section-overline">THE TOOLKIT</div>
            <h2>{query ? "Matching modules" : "Build your command deck"}</h2>
          </div>
          <div className="module-count"><span>{String(filteredModules.length).padStart(2, "0")}</span> MODULES <i>/</i> {String(modules.length).padStart(2, "0")}</div>
        </div>
        {filteredModules.length ? (
          <div className="module-grid">
            {filteredModules.map((module, index) => (
              <ModuleCard
                key={module.id}
                module={module}
                index={index + 1}
                onClick={() => onSelect(module.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <Search size={18} />
            <span>No modules match “{query}”. Try another search.</span>
          </div>
        )}
      </section>

      <section className="bottom-grid">
        <div className="terminal-card">
          <div className="card-topline"><span><Terminal size={14} /> BOOT SEQUENCE</span><span className="terminal-id">LOG // 0001</span></div>
          <div className="terminal-lines">
            <div><span className="terminal-time">001</span><b className="terminal-ok">[ OK ]</b><span>Interface initialized</span></div>
            <div><span className="terminal-time">002</span><b className="terminal-ok">[ OK ]</b><span>Local workspace ready</span></div>
            <div><span className="terminal-time">003</span><b className="terminal-wait">[ WAIT ]</b><span>Integrations awaiting setup</span></div>
            <div className="terminal-cursor-row"><span className="terminal-prompt">ws://</span><span className="terminal-cursor" /></div>
          </div>
        </div>
        <div className="vision-card">
          <div className="vision-icon"><WandSparkles size={17} /></div>
          <div className="vision-body">
            <div className="section-overline">BUILT AROUND YOU</div>
            <h3>One place. Your whole setup.</h3>
            <p>Every module starts local, stays transparent, and waits for your permission before it acts.</p>
          </div>
          <ArrowDownRight className="vision-arrow" size={18} />
          <div className="vision-watermark">WS</div>
        </div>
      </section>
    </div>
  );
}

function ModuleCard({
  module,
  index,
  onClick,
}: {
  module: ModuleInfo;
  index: number;
  onClick: () => void;
}) {
  const Icon = module.icon;
  return (
    <button className={`module-card accent-${module.accent}`} onClick={onClick}>
      <div className="module-card-top">
        <span className="module-index">0{index}</span>
        <span className={`module-status ${module.id === "game-library" || module.id === "app-launcher" || module.id === "mod-organizer" || module.id === "voice-control" || module.id === "dotfile-sync" || module.id === "system-tools" || module.id === "obs" || module.id === "audio-jarvis" ? "module-status-ready" : ""}`}>
          <span />
          {module.id === "game-library" ? "CONFIRM" : module.id === "app-launcher" ? "LOCAL" : module.id === "mod-organizer" ? "CHECKS" : module.id === "voice-control" ? "LOCAL" : module.id === "dotfile-sync" ? "BACKUP" : module.id === "system-tools" || module.id === "obs" ? "STREAM DECK" : module.id === "audio-jarvis" ? "LIVE CONTROL" : module.id === "system-tools" ? "READ ONLY" : "PLANNED"}
        </span>
      </div>
      <div className="module-icon"><Icon size={19} strokeWidth={1.7} /></div>
      <div className="module-eyebrow">{module.eyebrow}</div>
      <h3>{module.name}</h3>
      <p>{module.description}</p>
      <div className="module-card-bottom">
        <span>OPEN MODULE</span><ChevronRight size={15} />
      </div>
    </button>
  );
}

function ModuleView({ module, onBack }: { module: ModuleInfo; onBack: () => void }) {
  const Icon = module.icon;
  return (
    <section className={`module-view page-enter accent-${module.accent}`}>
      <div className="page-kicker"><span className="kicker-line" /> {module.eyebrow} / MODULE 0{modules.findIndex((entry) => entry.id === module.id) + 1}</div>
      <div className="module-view-heading">
        <div className="module-view-icon"><Icon size={22} /></div>
        <div>
          <h1>{module.name}</h1>
          <p>{module.description}</p>
        </div>
        <span className={`planned-badge ${module.id === "game-library" || module.id === "app-launcher" || module.id === "mod-organizer" || module.id === "voice-control" || module.id === "dotfile-sync" || module.id === "system-tools" || module.id === "obs" ? "readonly-badge" : ""}`}>
          <span />
          {module.id === "game-library" ? "USER CONFIRM" : module.id === "app-launcher" ? "LOCAL CONFIG" : module.id === "mod-organizer" ? "READ-ONLY CHECKS" : module.id === "voice-control" ? "LOCAL OLLAMA" : module.id === "dotfile-sync" ? "CONFIRM BEFORE BACKUP" : module.id === "system-tools" || module.id === "obs" ? "LOCAL WEBSOCKET" : module.id === "audio-jarvis" ? "PIPEWIRE / SYSTEMD" : module.id === "system-tools" ? "LOCAL / READ ONLY" : "PLANNED"}
        </span>
      </div>
      {module.id === "mod-organizer" ? (
        <Mo2Setup />
      ) : module.id === "game-library" ? (
        <SteamLibrary />
      ) : module.id === "app-launcher" ? (
        <AppLauncher />
      ) : module.id === "voice-control" ? (
        <OllamaChat />
      ) : module.id === "dotfile-sync" ? (
        <DotfileSync />
      ) : module.id === "system-tools" ? (
        <SystemMonitor />
      ) : module.id === "obs" ? (
        <ObsMonitor />
      ) : module.id === "audio-jarvis" ? (
        <AudioJarvisDeck />
      ) : (
        <>
          <div className="module-placeholder">
            <div className="placeholder-grid" />
            <div className="placeholder-orbit orbit-a" />
            <div className="placeholder-orbit orbit-b" />
            <div className="placeholder-center"><Icon size={30} strokeWidth={1.3} /></div>
            <div className="placeholder-label">MODULE INITIALIZATION PENDING</div>
          </div>
          <div className="module-info-grid">
            <div className="module-info-card">
              <div className="section-overline">CURRENT STATE</div>
              <div className="info-value">Not configured</div>
              <p>This module is a UI placeholder. No system data has been read.</p>
            </div>
            <div className="module-info-card">
              <div className="section-overline">NEXT PHASE</div>
              <div className="info-value">Permission-first setup</div>
              <p>Future actions will be explicit, observable, and gated by your approval.</p>
            </div>
          </div>
        </>
      )}
      <button className="back-button" onClick={onBack}><ChevronRight size={14} /> RETURN TO OVERVIEW</button>
    </section>
  );
}

type SteamGame = {
  appId: string;
  name: string;
  libraryPath: string;
  installDir: string | null;
};

type SteamScanResult = {
  steamDetected: boolean;
  librariesScanned: number;
  libraryPaths: string[];
  games: SteamGame[];
  issues: string[];
};

function SteamLibrary() {
  const [scan, setScan] = useState<SteamScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [scanning, setScanning] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [pendingLaunch, setPendingLaunch] = useState<SteamGame | null>(null);
  const desktopAvailable = isControlCenterDesktop();

  const runScan = async () => {
    setScanning(true);
    setError(null);
    setLaunchNotice(null);
    try {
      setScan(await invoke<SteamScanResult>("scan_steam_library"));
      setFilter("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setScanning(false);
    }
  };

  const confirmLaunch = async () => {
    if (!pendingLaunch) return;
    setLaunching(true);
    setLaunchError(null);
    try {
      const result = await invoke<{ processId: number }>("launch_steam_game", {
        appId: pendingLaunch.appId,
      });
      setLaunchNotice(
        `Launch request sent to Steam for ${pendingLaunch.name} (desktop request process ${result.processId}).`,
      );
      setPendingLaunch(null);
    } catch (reason) {
      setLaunchError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setLaunching(false);
    }
  };

  const filteredGames = scan?.games.filter((game) =>
    `${game.name} ${game.appId}`.toLowerCase().includes(filter.trim().toLowerCase()),
  ) ?? [];

  return (
    <section className="steam-browser" aria-label="Steam game library">
      <div className="steam-toolbar">
        <div>
          <div className="section-overline">LOCAL LIBRARY SCAN</div>
          <h2>Installed Steam games</h2>
          <p>Reads installed Steam manifests. Starting a game requires a separate confirmation.</p>
        </div>
        <button
          className="scan-button"
          onClick={runScan}
          disabled={!desktopAvailable || scanning}
          title={desktopAvailable ? "Scan Steam library folders" : "Run the Tauri desktop app to scan local files"}
        >
          {scanning ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />}
          {scanning ? "SCANNING..." : scan ? "SCAN AGAIN" : "SCAN LIBRARIES"}
        </button>
      </div>
      {!desktopAvailable && (
        <div className="steam-notice">
          <AlertTriangle size={15} />
          <span>Scanning and launch requests are available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
        </div>
      )}
      {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
      {launchNotice && <div className="launcher-notice" role="status"><CheckCircle2 size={15} />{launchNotice}</div>}
      {scan && (
        <div className="steam-results" aria-live="polite">
          <div className="steam-results-bar">
            <div className={`steam-detection ${scan.steamDetected ? "detected" : ""}`}>
              <span /> {scan.steamDetected ? "STEAM DETECTED" : "STEAM NOT FOUND"}
            </div>
            <div className="steam-result-count">
              <strong>{scan.games.length}</strong> GAMES
              <i />
              <strong>{scan.librariesScanned}</strong> LIBRARIES SCANNED
            </div>
            {scan.games.length > 0 && (
              <label className="game-filter">
                <Search size={14} />
                <input
                  type="search"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  placeholder="Filter games..."
                  aria-label="Filter Steam games"
                />
              </label>
            )}
          </div>
          {!scan.steamDetected ? (
            <div className="game-empty">
              <Gamepad2 size={21} />
              <div><strong>Steam was not found</strong><span>Checked standard Linux Steam install locations for this user.</span></div>
            </div>
          ) : scan.games.length === 0 ? (
            <div className="game-empty">
              <Gamepad2 size={21} />
              <div><strong>No installed games found</strong><span>Steam was detected, but no installed app manifests were found in its libraries.</span></div>
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="game-empty">
              <Search size={18} />
              <div><strong>No matching games</strong><span>Try a different title or app ID.</span></div>
            </div>
          ) : (
            <div className="steam-game-list">
              {filteredGames.map((game) => (
                <article className="steam-game-card" key={game.appId}>
                  <div className="steam-game-icon"><Gamepad2 size={18} /></div>
                  <div className="steam-game-details">
                    <h3>{game.name}</h3>
                    <span>APP ID {game.appId}{game.installDir ? ` · ${game.installDir}` : ""}</span>
                    <small title={game.libraryPath}>{game.libraryPath}</small>
                  </div>
                  <span className="installed-tag">INSTALLED</span>
                  <button
                    className="game-launch-button"
                    type="button"
                    disabled={!desktopAvailable || launching}
                    onClick={() => {
                      setPendingLaunch(game);
                      setLaunchError(null);
                      setLaunchNotice(null);
                    }}
                    title="Send a launch request to Steam after confirmation"
                  >
                    <Play size={12} fill="currentColor" /> PLAY
                  </button>
                </article>
              ))}
            </div>
          )}
          {scan.issues.length > 0 && (
            <details className="steam-issues">
              <summary><AlertTriangle size={13} /> {scan.issues.length} scan warning{scan.issues.length === 1 ? "" : "s"}</summary>
              <ul>{scan.issues.map((issue, index) => <li key={`${index}-${issue}`}>{issue}</li>)}</ul>
            </details>
          )}
        </div>
      )}
      {pendingLaunch && (
        <div className="launcher-dialog-backdrop">
          <section className="launcher-dialog" role="dialog" aria-modal="true" aria-labelledby="steam-launch-dialog-title">
            <div className="section-overline">STEAM LAUNCH REQUEST</div>
            <h2 id="steam-launch-dialog-title">Start {pendingLaunch.name}?</h2>
            <p>This asks your desktop to open the game in Steam. Steam may open or focus before the game starts.</p>
            <code>steam://rungameid/{pendingLaunch.appId}</code>
            {launchError && <div className="steam-error" role="alert"><AlertTriangle size={15} />{launchError}</div>}
            <div className="launcher-dialog-actions">
              <button
                className="launcher-cancel-button"
                type="button"
                disabled={launching}
                onClick={() => setPendingLaunch(null)}
              >
                CANCEL
              </button>
              <button
                className="game-launch-button"
                type="button"
                disabled={launching}
                onClick={confirmLaunch}
              >
                {launching ? <LoaderCircle size={14} className="spin" /> : <Play size={13} fill="currentColor" />}
                {launching ? "SENDING..." : "CONFIRM LAUNCH"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

type EnvironmentCheck = {
  id: string;
  label: string;
  status: "found" | "missing" | "not_checked" | "optional";
  detail: string;
};

type Mo2Environment = {
  checks: EnvironmentCheck[];
  protonTools: string[];
  steamLibrariesScanned: number;
  warnings: string[];
  guidance: string[];
};

function Mo2Setup() {
  const [mo2Path, setMo2Path] = useState("");
  const [report, setReport] = useState<Mo2Environment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const desktopAvailable = isControlCenterDesktop();

  const runCheck = async () => {
    setChecking(true);
    setError(null);
    try {
      setReport(await invoke<Mo2Environment>("check_mo2_environment", {
        mo2Path: mo2Path.trim() || null,
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setChecking(false);
    }
  };

  return (
    <section className="mo2-workspace" aria-label="MO2 and Proton setup checks">
      <div className="mo2-intro-panel">
        <div className="mo2-intro-copy">
          <div className="section-overline">ARCH LINUX / READ-ONLY DIAGNOSTICS</div>
          <h2>Check your modding setup</h2>
          <p>Inspect Steam libraries, Proton tools, Protontricks, and an optional MO2 executable path.</p>
          <span className="mo2-safety-note"><ShieldCheck size={13} /> No packages, prefixes, or files will be changed.</span>
        </div>
        <button className="mo2-check-button" type="button" onClick={runCheck} disabled={!desktopAvailable || checking}>
          {checking ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />}
          {checking ? "CHECKING..." : "CHECK SETUP"}
        </button>
      </div>

      <div className="mo2-path-panel">
        <label htmlFor="mo2-executable-path">
          <span>OPTIONAL MO2 EXECUTABLE PATH</span>
          <input
            id="mo2-executable-path"
            value={mo2Path}
            onChange={(event) => setMo2Path(event.target.value)}
            placeholder="/path/to/ModOrganizer.exe"
            autoComplete="off"
            disabled={!desktopAvailable || checking}
          />
        </label>
        <p>Only checks whether this selected file exists and is named ModOrganizer.exe; it does not open or execute it.</p>
      </div>

      {!desktopAvailable && (
        <div className="steam-notice">
          <AlertTriangle size={15} />
          <span>Local checks are available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
        </div>
      )}
      {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}

      {report && (
        <div className="mo2-report" aria-live="polite">
          <div className="launcher-list-heading">
            <div>
              <div className="section-overline">ENVIRONMENT REPORT</div>
              <h2>Setup checks</h2>
            </div>
            <span className="launcher-count">{report.steamLibrariesScanned} STEAM LIBRARIES</span>
          </div>

          <div className="mo2-check-grid">
            {report.checks.map((check) => (
              <article className={`mo2-check-card check-${check.status.replace("_", "-")}`} key={check.id}>
                <div className="mo2-check-top">
                  <span className="mo2-check-indicator" />
                  <span>{check.status.replace("_", " ").toUpperCase()}</span>
                </div>
                <h3>{check.label}</h3>
                <p>{check.detail}</p>
              </article>
            ))}
          </div>

          {report.protonTools.length > 0 && (
            <div className="proton-tool-list">
              <div className="section-overline">DETECTED PROTON TOOLS</div>
              <div>{report.protonTools.map((tool) => <span key={tool}>{tool}</span>)}</div>
            </div>
          )}

          <div className="mo2-guidance">
            <div className="section-overline">MANUAL SETUP NOTES / ARCH LINUX</div>
            <ol>{report.guidance.map((step) => <li key={step}>{step}</li>)}</ol>
          </div>

          {report.warnings.length > 0 && (
            <details className="steam-issues">
              <summary><AlertTriangle size={13} /> {report.warnings.length} scan warning{report.warnings.length === 1 ? "" : "s"}</summary>
              <ul>{report.warnings.map((warning, index) => <li key={`${index}-${warning}`}>{warning}</li>)}</ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}

type OllamaModel = {
  name: string;
};

type OllamaMessage = {
  role: "user" | "assistant";
  content: string;
};

function boundedOllamaContext(messages: OllamaMessage[]): OllamaMessage[] {
  const encoder = new TextEncoder();
  const context: OllamaMessage[] = [];
  let totalBytes = 0;
  for (const message of [...messages].reverse()) {
    const messageBytes = encoder.encode(message.content).byteLength;
    if (context.length >= 40 || totalBytes + messageBytes > 65_536) break;
    context.push(message);
    totalBytes += messageBytes;
  }
  return context.reverse();
}

function OllamaChat() {
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [messages, setMessages] = useState<OllamaMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [sending, setSending] = useState(false);
  const desktopAvailable = isControlCenterDesktop();

  const connect = async () => {
    setConnecting(true);
    setConnected(false);
    setError(null);
    try {
      const availableModels = await invoke<OllamaModel[]>("list_ollama_models");
      setModels(availableModels);
      setConnected(true);
      setSelectedModel((current) =>
        availableModels.some((model) => model.name === current)
          ? current
          : availableModels[0]?.name ?? "",
      );
    } catch (reason) {
      setModels([]);
      setSelectedModel("");
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setConnecting(false);
    }
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = draft.trim();
    if (!prompt || !selectedModel || sending) return;

    if (new TextEncoder().encode(prompt).byteLength > 16_384) {
      setError("This message is too long. Keep it under 16 KB and try again.");
      return;
    }

    const userMessage: OllamaMessage = { role: "user", content: prompt };
    const requestMessages = boundedOllamaContext([...messages, userMessage]);
    setPendingPrompt(prompt);
    setSending(true);
    setError(null);
    try {
      const response = await invoke<string>("chat_with_ollama", {
        model: selectedModel,
        messages: requestMessages,
      });
      const assistantMessage: OllamaMessage = { role: "assistant", content: response };
      setMessages([...requestMessages, assistantMessage].slice(-40));
      setDraft("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setPendingPrompt(null);
      setSending(false);
    }
  };

  return (
    <section className="ollama-workspace" aria-label="Local Ollama chat">
      <div className="ollama-panel">
        <div className="ollama-panel-heading">
          <div>
            <div className="section-overline">LOCAL SERVICE / NO SYSTEM ACTIONS</div>
            <h2>Connect to Ollama</h2>
            <p>App requests go only to <code>http://127.0.0.1:11434</code>. Use a locally stored model for on-device inference.</p>
          </div>
          <button
            className="ollama-connect-button"
            type="button"
            onClick={connect}
            disabled={!desktopAvailable || connecting || sending}
          >
            {connecting ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
            {connecting ? "CONNECTING..." : connected ? "REFRESH MODELS" : "CONNECT"}
          </button>
        </div>

        <div className="ollama-toolbar">
          <div className={`ollama-status ${connected ? "connected" : ""}`}>
            <span />
            {connected ? "OLLAMA REACHABLE" : "NOT CONNECTED"}
          </div>
          <label className="ollama-model-select">
            <span>MODEL</span>
            <select
              value={selectedModel}
              onChange={(event) => setSelectedModel(event.target.value)}
              disabled={!connected || models.length === 0 || sending}
            >
              {models.length === 0 && <option value="">No models available</option>}
              {models.map((model) => <option value={model.name} key={model.name}>{model.name}</option>)}
            </select>
          </label>
        </div>

        {!desktopAvailable && (
          <div className="steam-notice">
            <AlertTriangle size={15} />
            <span>Local Ollama access is available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
          </div>
        )}
        {connected && models.length === 0 && (
          <div className="ollama-empty-models" role="status">
            Ollama is reachable, but it has no models available. Add a model to Ollama, then refresh this list.
          </div>
        )}
        {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
      </div>

      <div className="ollama-chat-panel">
        <div className="ollama-chat-heading">
          <div>
            <div className="section-overline">SESSION / IN-MEMORY ONLY</div>
            <h2>Local chat</h2>
          </div>
          <span className="launcher-count">NO SYSTEM ACTIONS</span>
        </div>

        <div className="ollama-message-list" role="log" aria-live="polite">
          {messages.length === 0 && pendingPrompt === null && (
            <div className="ollama-chat-empty">
              <Sparkles size={18} />
              <span>Connect to a local model and send a message to begin.</span>
            </div>
          )}
          {messages.map((message, index) => (
            <article className={`ollama-message ${message.role}`} key={`${index}-${message.role}`}>
              <span>{message.role === "user" ? "YOU" : "MODEL"}</span>
              <p>{message.content}</p>
            </article>
          ))}
          {pendingPrompt !== null && (
            <article className="ollama-message user pending">
              <span>YOU</span>
              <p>{pendingPrompt}</p>
            </article>
          )}
          {sending && <div className="ollama-thinking"><LoaderCircle size={13} className="spin" /> MODEL THINKING...</div>}
        </div>

        <form className="ollama-chat-form" onSubmit={sendMessage}>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={connected ? "Ask your local model..." : "Connect to Ollama to start chatting"}
            aria-label="Message for the local Ollama model"
            maxLength={16_384}
            disabled={!connected || !selectedModel || sending}
          />
          <button
            className="ollama-send-button"
            type="submit"
            disabled={!connected || !selectedModel || sending || !draft.trim()}
          >
            {sending ? <LoaderCircle size={15} className="spin" /> : <ArrowUpRight size={15} />}
            {sending ? "WAIT" : "SEND"}
          </button>
        </form>
        <p className="ollama-privacy-note"><ShieldCheck size={12} /> No microphone, saved chat history, or control-center actions in this version.</p>
      </div>
    </section>
  );
}

type ObsScene = {
  sceneName: string;
  sceneIndex: number;
};

type ObsStatus = {
  host: string;
  port: number;
  obsVersion: string;
  websocketVersion: string;
  currentScene: string;
  scenes: ObsScene[];
  streaming: boolean;
  recording: boolean;
  authenticated: boolean;
};

function ObsMonitor() {
  const [host, setHost] = useState("127.0.0.1");
  const [port, setPort] = useState("4455");
  const [password, setPassword] = useState("");
  const [report, setReport] = useState<ObsStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const desktopAvailable = isControlCenterDesktop();

  const parsePort = () => {
    const portNumber = Number(port);
    if (!Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
      setError("Enter a valid OBS WebSocket port between 1 and 65535.");
      return null;
    }
    return portNumber;
  };

  const connect = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const portNumber = parsePort();
    if (!portNumber) return;

    setConnecting(true);
    setError(null);
    try {
      setReport(await invoke<ObsStatus>("read_obs_status", {
        host: host.trim() || "127.0.0.1",
                                        port: portNumber,
                                        password: password || null,
      }));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setConnecting(false);
    }
  };

  const switchScene = async (sceneName: string) => {
    const portNumber = parsePort();
    if (!portNumber || busyAction) return;
    setBusyAction(`scene:${sceneName}`);
    setError(null);
    try {
      setReport(await invoke<ObsStatus>("set_obs_scene", {
        host: host.trim() || "127.0.0.1",
                                        port: portNumber,
                                        password: password || null,
                                        sceneName,
      }));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusyAction(null);
    }
  };

  const toggleStream = async () => {
    const portNumber = parsePort();
    if (!portNumber || busyAction) return;
    setBusyAction("stream");
    setError(null);
    try {
      setReport(await invoke<ObsStatus>("toggle_obs_stream", {
        host: host.trim() || "127.0.0.1",
                                        port: portNumber,
                                        password: password || null,
      }));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusyAction(null);
    }
  };

  const toggleRecord = async () => {
    const portNumber = parsePort();
    if (!portNumber || busyAction) return;
    setBusyAction("record");
    setError(null);
    try {
      setReport(await invoke<ObsStatus>("toggle_obs_record", {
        host: host.trim() || "127.0.0.1",
                                        port: portNumber,
                                        password: password || null,
      }));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section className="obs-workspace" aria-label="OBS Studio status and controls">
    <div className="obs-connect-panel">
    <div className="launcher-panel-heading">
    <div>
    <div className="section-overline">OBS WEBSOCKET / STREAM DECK</div>
    <h2>Connect to OBS Studio</h2>
    <p>Connect to local OBS (127.0.0.1) or a LAN streaming PC (e.g. 192.168.1.18) on port 4455.</p>
    </div>
    <div className="launcher-add-icon"><MonitorPlay size={18} /></div>
    </div>

    <form className="obs-connect-form" onSubmit={connect}>
    <label>
    <span>HOST IP</span>
    <input
    type="text"
    value={host}
    onChange={(event) => {
      setHost(event.target.value);
      setError(null);
    }}
    placeholder="127.0.0.1"
    disabled={!desktopAvailable || connecting}
    />
    </label>
    <label>
    <span>PORT</span>
    <input
    type="number"
    min="1"
    max="65535"
    value={port}
    onChange={(event) => {
      setPort(event.target.value);
      setError(null);
    }}
    disabled={!desktopAvailable || connecting}
    />
    </label>
    <label>
    <span>WEBSOCKET PASSWORD</span>
    <input
    type="password"
    value={password}
    onChange={(event) => {
      setPassword(event.target.value);
      setError(null);
    }}
    autoComplete="off"
    placeholder="Only if enabled in OBS"
    disabled={!desktopAvailable || connecting}
    />
    </label>
    <button className="obs-connect-button" type="submit" disabled={!desktopAvailable || connecting}>
    {connecting ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
    {connecting ? "CONNECTING..." : report ? "REFRESH STATUS" : "CONNECT"}
    </button>
    </form>

    <p className="obs-safety-note"><ShieldCheck size={13} /> Connects only to loopback or private LAN IPs. Password stays in session memory only.</p>
    {!desktopAvailable && (
      <div className="steam-notice">
      <AlertTriangle size={15} />
      <span>OBS controls are available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
      </div>
    )}
    {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
    </div>

    <div className="obs-status-panel" aria-live="polite">
    <div className="launcher-list-heading">
    <div>
    <div className="section-overline">LIVE STREAM &amp; SCENE CONTROLS</div>
    <h2>OBS status</h2>
    </div>
    <span className="launcher-count">{report ? `${report.host}:${report.port}` : "NOT CONNECTED"}</span>
    </div>
    {!report ? (
      <div className="launcher-empty"><MonitorPlay size={18} /> Connect to load OBS scenes and stream/record controls.</div>
    ) : (
      <>
      <div className="obs-version-grid">
      <div><span>OBS VERSION</span><strong>{report.obsVersion}</strong></div>
      <div><span>WEBSOCKET</span><strong>{report.websocketVersion}</strong></div>
      <div><span>AUTHENTICATION</span><strong>{report.authenticated ? "PASSWORD VERIFIED" : "NOT REQUIRED"}</strong></div>
      </div>

      <div className="obs-scene-heading">
      <div>
      <div className="section-overline">OUTPUT CONTROLS</div>
      <h3>{report.streaming ? "STREAMING LIVE" : "STREAM OFFLINE"} · {report.recording ? "RECORDING" : "REC IDLE"}</h3>
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
      <button
      type="button"
      className="obs-connect-button"
      onClick={toggleStream}
      disabled={!!busyAction}
      style={report.streaming ? { borderColor: "#ef4444", color: "#fca5a5" } : undefined}
      >
      {busyAction === "stream" ? <LoaderCircle size={14} className="spin" /> : <MonitorPlay size={14} />}
      {report.streaming ? "STOP STREAM" : "START STREAM"}
      </button>
      <button
      type="button"
      className="obs-connect-button"
      onClick={toggleRecord}
      disabled={!!busyAction}
      style={report.recording ? { borderColor: "#f59e0b", color: "#fcd34d" } : undefined}
      >
      {busyAction === "record" ? <LoaderCircle size={14} className="spin" /> : <MonitorPlay size={14} />}
      {report.recording ? "STOP RECORD" : "START RECORD"}
      </button>
      </div>
      </div>

      <div className="obs-scene-heading">
      <div>
      <div className="section-overline">PROGRAM SCENE (CLICK TO SWITCH)</div>
      <h3>{report.currentScene}</h3>
      </div>
      <span className="launcher-count">{String(report.scenes.length).padStart(2, "0")} SCENES</span>
      </div>
      {report.scenes.length === 0 ? (
        <div className="launcher-empty"><AlertTriangle size={17} /> OBS reported no scenes.</div>
      ) : (
        <div className="obs-scene-list">
        {report.scenes.map((scene) => {
          const isCurrent = scene.sceneName === report.currentScene;
          const isSwitching = busyAction === `scene:${scene.sceneName}`;
          return (
            <button
            type="button"
            className={`obs-scene-item ${isCurrent ? "active" : ""}`}
            key={`${scene.sceneIndex}-${scene.sceneName}`}
            onClick={() => switchScene(scene.sceneName)}
            disabled={!!busyAction}
            style={{ width: "100%", textAlign: "left", cursor: busyAction ? "wait" : "pointer" }}
            >
            <span>{String(scene.sceneIndex + 1).padStart(2, "0")}</span>
            <strong>{scene.sceneName}</strong>
            {isSwitching ? <small>SWITCHING...</small> : isCurrent ? <small>ON AIR</small> : <small>SWITCH</small>}
            </button>
          );
        })}
        </div>
      )}
      </>
    )}
    </div>
    </section>
  );
}

type GpuStatus = {
  name: string;
  busyPercent: number | null;
  edgeTempC: number | null;
  junctionTempC: number | null;
  memTempC: number | null;
  fanRpm: number | null;
  sclkMhz: number | null;
  mclkMhz: number | null;
  powerWatts: number | null;
  powerCapWatts: number | null;
  vramUsedBytes: number | null;
  vramTotalBytes: number | null;
};

type DriveStatus = {
  mountPoint: string;
  device: string;
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  usePercent: number;
};

type SystemStatus = {
  osName: string;
  kernel: string;
  architecture: string;
  processor: string;
  logicalCores: number;
  memoryTotalBytes: number;
  memoryAvailableBytes: number;
  uptimeSeconds: number;
  gpu: GpuStatus | null;
  drives: DriveStatus[];
};

function formatSystemBytes(bytes: number) {
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  return days > 0 ? `${days}d ${hours}h ${minutes}m` : `${hours}h ${minutes}m`;
}

function SystemMonitor() {
  const [report, setReport] = useState<SystemStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [livePoll, setLivePoll] = useState(true);
  const desktopAvailable = isControlCenterDesktop();

  const refresh = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      setReport(await invoke<SystemStatus>("read_system_status"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (!desktopAvailable) return;
    refresh();
  }, [desktopAvailable]);

  useEffect(() => {
    if (!desktopAvailable || !livePoll) return;
    const timer = window.setInterval(() => {
      refresh(true);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [desktopAvailable, livePoll]);

  const memoryUsedPercent = report
    ? Math.round(((report.memoryTotalBytes - report.memoryAvailableBytes) / report.memoryTotalBytes) * 100)
    : 0;

  const vramUsedPercent =
    report?.gpu?.vramUsedBytes != null && report?.gpu?.vramTotalBytes
      ? Math.round((report.gpu.vramUsedBytes / report.gpu.vramTotalBytes) * 100)
      : 0;

  return (
    <section className="system-workspace" aria-label="Local Linux system status">
      <div className="system-status-panel">
        <div className="launcher-panel-heading">
          <div>
            <div className="section-overline">LOCAL TELEMETRY · RX 7600 · STORAGE</div>
            <h2>System overview</h2>
            <p>Live hardware telemetry from Linux sysfs/hwmon and mounted /mnt/ storage drives.</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="system-refresh-button"
              type="button"
              onClick={() => setLivePoll((prev) => !prev)}
              disabled={!desktopAvailable}
              style={livePoll ? { borderColor: "#00ffd1", color: "#00ffd1" } : undefined}
            >
              <Activity size={14} />
              {livePoll ? "LIVE 2S: ON" : "LIVE 2S: OFF"}
            </button>
            <button className="system-refresh-button" type="button" onClick={() => refresh(false)} disabled={!desktopAvailable || loading}>
              {loading ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
              {loading ? "SCANNING..." : "REFRESH"}
            </button>
          </div>
        </div>

        {!desktopAvailable && (
          <div className="steam-notice">
            <AlertTriangle size={15} />
            <span>System status is available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
          </div>
        )}
        {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
        {!report && !error && (
          <div className="launcher-empty"><Activity size={18} /> Loading system telemetry...</div>
        )}
        {report && (
          <>
            <div className="system-stat-grid" aria-live="polite">
              <div><span>DISTRIBUTION</span><strong>{report.osName}</strong></div>
              <div><span>KERNEL</span><strong>{report.kernel}</strong></div>
              <div><span>PROCESSOR</span><strong>{report.processor} ({report.logicalCores}T)</strong></div>
              <div><span>UPTIME</span><strong>{formatUptime(report.uptimeSeconds)}</strong></div>
            </div>
            <div className="system-memory">
              <div className="system-memory-heading">
                <div><span>SYSTEM RAM</span><strong>{formatSystemBytes(report.memoryTotalBytes - report.memoryAvailableBytes)} / {formatSystemBytes(report.memoryTotalBytes)}</strong></div>
                <small>{memoryUsedPercent}% used · {formatSystemBytes(report.memoryAvailableBytes)} free</small>
              </div>
              <div className="system-memory-track" role="meter" aria-label="Memory used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={memoryUsedPercent}>
                <span style={{ width: `${memoryUsedPercent}%` }} />
              </div>
            </div>

            {report.gpu && (
              <div style={{ marginTop: "1.5rem" }}>
                <div className="obs-scene-heading">
                  <div>
                    <div className="section-overline">AMD RADEON TELEMETRY (HWMON / DRM)</div>
                    <h3>{report.gpu.name}</h3>
                  </div>
                  <span className="launcher-count">
                    {report.gpu.busyPercent !== null ? `${report.gpu.busyPercent}% LOAD` : "ONLINE"}
                  </span>
                </div>
                <div className="system-stat-grid">
                  <div><span>GPU EDGE / HOTSPOT</span><strong>{report.gpu.edgeTempC !== null ? `${report.gpu.edgeTempC.toFixed(0)}°C` : "--"} / {report.gpu.junctionTempC !== null ? `${report.gpu.junctionTempC.toFixed(0)}°C` : "--"}</strong></div>
                  <div><span>VRAM TEMP</span><strong>{report.gpu.memTempC !== null ? `${report.gpu.memTempC.toFixed(0)}°C` : "--"}</strong></div>
                  <div><span>CORE / MEM CLOCK</span><strong>{report.gpu.sclkMhz ?? "--"} MHz / {report.gpu.mclkMhz ?? "--"} MHz</strong></div>
                  <div><span>FAN / POWER</span><strong>{report.gpu.fanRpm ?? "--"} RPM · {report.gpu.powerWatts !== null ? `${report.gpu.powerWatts.toFixed(0)}W` : "--"}{report.gpu.powerCapWatts !== null ? ` / ${report.gpu.powerCapWatts.toFixed(0)}W` : ""}</strong></div>
                </div>
                {report.gpu.vramUsedBytes !== null && report.gpu.vramTotalBytes !== null && (
                  <div className="system-memory">
                    <div className="system-memory-heading">
                      <div><span>VRAM USAGE</span><strong>{formatSystemBytes(report.gpu.vramUsedBytes)} / {formatSystemBytes(report.gpu.vramTotalBytes)}</strong></div>
                      <small>{vramUsedPercent}% used</small>
                    </div>
                    <div className="system-memory-track" role="meter" aria-label="VRAM used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={vramUsedPercent}>
                      <span style={{ width: `${vramUsedPercent}%` }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {report.drives.length > 0 && (
              <div style={{ marginTop: "1.5rem" }}>
                <div className="obs-scene-heading">
                  <div>
                    <div className="section-overline">STORAGE &amp; /MNT/ DRIVES</div>
                    <h3>Mounted Filesystems</h3>
                  </div>
                  <span className="launcher-count">{String(report.drives.length).padStart(2, "0")} VOLUMES</span>
                </div>
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {report.drives.map((drive) => (
                    <div className="system-memory" key={drive.mountPoint} style={{ marginTop: 0 }}>
                      <div className="system-memory-heading">
                        <div><span>{drive.mountPoint} ({drive.device})</span><strong>{formatSystemBytes(drive.usedBytes)} / {formatSystemBytes(drive.totalBytes)}</strong></div>
                        <small style={drive.usePercent >= 85 ? { color: "#fca5a5" } : undefined}>{drive.usePercent}% used · {formatSystemBytes(drive.availableBytes)} free</small>
                      </div>
                      <div className="system-memory-track" role="meter" aria-label={`${drive.mountPoint} used`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={drive.usePercent}>
<span style={{ width: `${drive.usePercent}%`, background: drive.usePercent >= 85 ? "#ef4444" : undefined }} />
</div>
</div>
))}
</div>
</div>
)}
</>
)}
<p className="system-note">Read-only local telemetry from /proc, /sys/class/drm, and df.</p>
</div>
</section>
);
}
type DotfileEntry = {
  relativePath: string;
  exists: boolean;
  sizeBytes: number | null;
};

type DotfileSettings = {
  repository: string;
  files: DotfileEntry[];
};

type BackupFile = {
  sourcePath: string;
  targetPath: string;
  sizeBytes: number;
};

type BackupPreview = {
  repository: string;
  defaultBranch: string;
  githubUser: string;
  isPrivate: boolean;
  files: BackupFile[];
};

type BackupResult = {
  repository: string;
  branch: string;
  commitSha: string;
  filesBackedUp: number;
};

function DotfileSync() {
  const [settings, setSettings] = useState<DotfileSettings>({ repository: "", files: [] });
  const [repository, setRepository] = useState("");
  const [filePath, setFilePath] = useState("");
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [backupResult, setBackupResult] = useState<BackupResult | null>(null);
  const [confirmedContents, setConfirmedContents] = useState(false);
  const [confirmedPublicRepo, setConfirmedPublicRepo] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingFile, setAddingFile] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [removingFile, setRemovingFile] = useState<string | null>(null);
  const desktopAvailable = isControlCenterDesktop();
  const configBusy = addingFile || reviewing || backingUp || removingFile !== null;

  useEffect(() => {
    if (!desktopAvailable) {
      setLoading(false);
      return;
    }

    let active = true;
    invoke<DotfileSettings>("get_dotfile_settings")
      .then((loaded) => {
        if (!active) return;
        setSettings(loaded);
        setRepository(loaded.repository);
      })
      .catch((reason: unknown) => {
        if (active) setLoadError(reason instanceof Error ? reason.message : String(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [desktopAvailable]);

  const invalidateReview = () => {
    setPreview(null);
    setBackupResult(null);
    setConfirmedContents(false);
    setConfirmedPublicRepo(false);
    setNotice(null);
  };

  const handleAddFile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddingFile(true);
    setError(null);
    invalidateReview();
    try {
      const updated = await invoke<DotfileSettings>("add_dotfile_to_backup", { path: filePath });
      setSettings(updated);
      setFilePath("");
      setNotice("File added to the local backup allowlist.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setAddingFile(false);
    }
  };

  const handleRemoveFile = async (entry: DotfileEntry) => {
    setRemovingFile(entry.relativePath);
    setError(null);
    invalidateReview();
    try {
      setSettings(await invoke<DotfileSettings>("remove_dotfile_from_backup", {
        relativePath: entry.relativePath,
      }));
      setNotice("File removed from the local backup allowlist.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setRemovingFile(null);
    }
  };

  const reviewBackup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReviewing(true);
    setError(null);
    setNotice(null);
    setPreview(null);
    setBackupResult(null);
    setConfirmedContents(false);
    setConfirmedPublicRepo(false);
    try {
      const saved = await invoke<DotfileSettings>("save_dotfile_repository", { repository });
      setSettings(saved);
      setRepository(saved.repository);
      setPreview(await invoke<BackupPreview>("preview_dotfile_backup"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setReviewing(false);
    }
  };

  const confirmBackup = async () => {
    if (!preview || !confirmedContents || (!preview.isPrivate && !confirmedPublicRepo)) return;
    setBackingUp(true);
    setError(null);
    setNotice(null);
    try {
      const result = await invoke<BackupResult>("backup_dotfiles", {
        allowPublicRepository: confirmedPublicRepo,
      });
      setBackupResult(result);
      setNotice(`Backed up ${result.filesBackedUp} selected file(s) in commit ${result.commitSha.slice(0, 7)}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setBackingUp(false);
    }
  };

  return (
    <section className="dotfile-workspace" aria-label="GitHub dotfile backup">
      <div className="dotfile-config-panel">
        <div className="launcher-panel-heading">
          <div>
            <div className="section-overline">ALLOWLISTED FILES / BACKUP ONLY</div>
            <h2>Choose a private or reviewed GitHub repository</h2>
            <p>Uses your signed-in GitHub CLI and writes one commit to an existing repository's default branch. Only files you add below are included; the app never scans your home directory.</p>
          </div>
          <div className="launcher-add-icon"><Github size={18} /></div>
        </div>

        <form className="dotfile-repository-form" onSubmit={reviewBackup}>
          <label>
            <span>GITHUB REPOSITORY</span>
            <input
              value={repository}
              onChange={(event) => {
                setRepository(event.target.value);
                invalidateReview();
              }}
              placeholder="owner/dotfiles"
              maxLength={200}
              required
              disabled={!desktopAvailable || configBusy}
            />
          </label>
          <button className="dotfile-review-button" type="submit" disabled={!desktopAvailable || configBusy || settings.files.length === 0}>
            {reviewing ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
            {reviewing ? "CHECKING..." : "REVIEW BACKUP"}
          </button>
        </form>

        <form className="dotfile-add-form" onSubmit={handleAddFile}>
          <label>
            <span>ADD A FILE INSIDE YOUR HOME DIRECTORY</span>
            <input
              value={filePath}
              onChange={(event) => setFilePath(event.target.value)}
              placeholder="/home/you/.config/example/config"
              autoComplete="off"
              required
              disabled={!desktopAvailable || configBusy}
            />
          </label>
          <button className="dotfile-add-button" type="submit" disabled={!desktopAvailable || configBusy}>
            {addingFile ? <LoaderCircle size={14} className="spin" /> : <Plus size={14} />}
            {addingFile ? "ADDING..." : "ADD FILE"}
          </button>
        </form>

        <div className="dotfile-safety-note">
          <ShieldCheck size={13} />
          Only paths under your home directory are accepted (8 MB per file, 24 MB total). No secret scanning is performed; review file contents yourself before backup.
        </div>
        {!desktopAvailable && (
          <div className="steam-notice">
            <AlertTriangle size={15} />
            <span>Dotfile backup is available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
          </div>
        )}
      </div>

      {loadError && <div className="steam-error" role="alert"><AlertTriangle size={15} />{loadError}</div>}
      {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
      {notice && <div className="launcher-notice" role="status"><CheckCircle2 size={15} />{notice}</div>}

      <div className="dotfile-list-panel">
        <div className="launcher-list-heading">
          <div>
            <div className="section-overline">LOCAL ALLOWLIST</div>
            <h2>Selected files</h2>
          </div>
          <span className="launcher-count">{String(settings.files.length).padStart(2, "0")} FILES</span>
        </div>
        {loading ? (
          <div className="launcher-empty"><LoaderCircle size={17} className="spin" /> Loading backup settings...</div>
        ) : !desktopAvailable ? (
          <div className="launcher-empty"><AlertTriangle size={17} /> Open the Tauri desktop app to manage the backup list.</div>
        ) : loadError ? (
          <div className="launcher-empty"><AlertTriangle size={17} /> Backup settings could not be loaded. Resolve the error and reopen this module.</div>
        ) : settings.files.length === 0 ? (
          <div className="launcher-empty"><Github size={18} /> Add specific dotfiles above. No directory scan is performed.</div>
        ) : (
          <div className="dotfile-list">
            {settings.files.map((entry) => (
              <article className="dotfile-list-item" key={entry.relativePath}>
                <div className={`dotfile-file-status ${entry.exists ? "ready" : ""}`}><span />{entry.exists ? "READY" : "MISSING"}</div>
                <div className="dotfile-file-details">
                  <code title={entry.relativePath}>{entry.relativePath}</code>
                  <small>{entry.exists && entry.sizeBytes !== null ? `${formatBytes(entry.sizeBytes)} · saved path inside home directory` : "File not available; it cannot be backed up."}</small>
                </div>
                <button
                  className="launcher-remove-button"
                  type="button"
                  disabled={configBusy}
                  aria-label={`Remove ${entry.relativePath} from backup list`}
                  title="Remove from backup list"
                  onClick={() => handleRemoveFile(entry)}
                >
                  {removingFile === entry.relativePath ? <LoaderCircle size={14} className="spin" /> : <Trash2 size={14} />}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {preview && (
        <div className="dotfile-review-panel">
          <div className="launcher-list-heading">
            <div>
              <div className="section-overline">REVIEW BEFORE WRITING</div>
              <h2>Backup plan</h2>
            </div>
            <span className={`dotfile-visibility ${preview.isPrivate ? "private" : "public"}`}>
              {preview.isPrivate ? "PRIVATE REPOSITORY" : "PUBLIC REPOSITORY"}
            </span>
          </div>
          <div className="dotfile-review-meta">
            <span>DESTINATION <strong>{preview.repository}</strong></span>
            <span>BRANCH <strong>{preview.defaultBranch}</strong></span>
            <span>GITHUB ACCOUNT <strong>{preview.githubUser}</strong></span>
          </div>
          <div className="dotfile-review-files">
            {preview.files.map((file) => (
              <div className="dotfile-review-file" key={file.targetPath}>
                <code>{file.targetPath}</code>
                <span>{formatBytes(file.sizeBytes)} · create or replace</span>
              </div>
            ))}
          </div>
          <label className="dotfile-confirmation">
            <input
              type="checkbox"
              checked={confirmedContents}
              onChange={(event) => setConfirmedContents(event.target.checked)}
              disabled={backingUp}
            />
            <span>I reviewed these files and understand the current contents will be committed to this repository.</span>
          </label>
          {!preview.isPrivate && (
            <label className="dotfile-confirmation public-warning">
              <input
                type="checkbox"
                checked={confirmedPublicRepo}
                onChange={(event) => setConfirmedPublicRepo(event.target.checked)}
                disabled={backingUp}
              />
              <span>This repository is public. I understand anyone may view these backed-up files.</span>
            </label>
          )}
          <button
            className="dotfile-backup-button"
            type="button"
            onClick={confirmBackup}
            disabled={!confirmedContents || (!preview.isPrivate && !confirmedPublicRepo) || backingUp || backupResult !== null}
          >
            {backingUp ? <LoaderCircle size={14} className="spin" /> : <Github size={14} />}
            {backingUp ? "BACKING UP..." : backupResult ? "BACKUP COMPLETE" : "COMMIT SELECTED FILES"}
          </button>
        </div>
      )}
    </section>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type LauncherApp = {
  name: string;
  executable: string;
};

type LaunchResult = {
  processId: number;
};

function AppLauncher() {
  const [apps, setApps] = useState<LauncherApp[]>([]);
  const [name, setName] = useState("");
  const [executable, setExecutable] = useState("");
  const [pendingLaunch, setPendingLaunch] = useState<LauncherApp | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const desktopAvailable = isControlCenterDesktop();

  useEffect(() => {
    if (!desktopAvailable) {
      setLoading(false);
      return;
    }

    let active = true;
    invoke<LauncherApp[]>("list_launcher_apps")
      .then((entries) => {
        if (active) setApps(entries);
      })
      .catch((reason: unknown) => {
        if (active) setLoadError(reason instanceof Error ? reason.message : String(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [desktopAvailable]);

  const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await invoke<LauncherApp[]>("add_launcher_app", { name, executable });
      setApps(updated);
      setName("");
      setExecutable("");
      setNotice("App saved to your local launcher.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (entry: LauncherApp) => {
    setRemoving(entry.executable);
    setError(null);
    setNotice(null);
    try {
      setApps(await invoke<LauncherApp[]>("remove_launcher_app", { executable: entry.executable }));
      setNotice(`${entry.name} was removed from your launcher.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setRemoving(null);
    }
  };

  const confirmLaunch = async () => {
    if (!pendingLaunch) return;
    setLaunching(true);
    setLaunchError(null);
    try {
      const result = await invoke<LaunchResult>("launch_launcher_app", {
        executable: pendingLaunch.executable,
      });
      setNotice(`${pendingLaunch.name} started (process ${result.processId}).`);
      setPendingLaunch(null);
    } catch (reason) {
      setLaunchError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setLaunching(false);
    }
  };

  return (
    <section className="launcher-workspace" aria-label="App launcher">
      <div className="launcher-add-panel">
        <div className="launcher-panel-heading">
          <div>
            <div className="section-overline">LOCAL APP SHORTCUTS</div>
            <h2>Add an application</h2>
            <p>Save a full executable path. The app starts directly without a shell or custom arguments.</p>
          </div>
          <div className="launcher-add-icon"><Plus size={18} /></div>
        </div>
        <form className="launcher-add-form" onSubmit={handleAdd}>
          <label>
            <span>DISPLAY NAME</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Firefox"
              maxLength={80}
              required
              disabled={!desktopAvailable || saving}
            />
          </label>
          <label>
            <span>EXECUTABLE PATH</span>
            <input
              value={executable}
              onChange={(event) => setExecutable(event.target.value)}
              placeholder="/usr/bin/firefox"
              autoComplete="off"
              required
              disabled={!desktopAvailable || saving}
            />
          </label>
          <button className="launcher-save-button" type="submit" disabled={!desktopAvailable || saving}>
            {saving ? <LoaderCircle size={14} className="spin" /> : <Plus size={14} />}
            {saving ? "SAVING..." : "ADD APP"}
          </button>
        </form>
        {!desktopAvailable && (
          <div className="steam-notice">
            <AlertTriangle size={15} />
            <span>App management is available in the Tauri desktop app. Start it with <code>npm run tauri dev</code>.</span>
          </div>
        )}
      </div>

      {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
      {loadError && <div className="steam-error" role="alert"><AlertTriangle size={15} />{loadError}</div>}
      {notice && <div className="launcher-notice" role="status"><CheckCircle2 size={15} />{notice}</div>}

      <div className="launcher-list-panel">
        <div className="launcher-list-heading">
          <div>
            <div className="section-overline">YOUR SHORTCUTS</div>
            <h2>Saved applications</h2>
          </div>
          <span className="launcher-count">{String(apps.length).padStart(2, "0")} APPS</span>
        </div>
        {loading ? (
          <div className="launcher-empty"><LoaderCircle size={17} className="spin" /> Loading saved apps...</div>
        ) : !desktopAvailable ? (
          <div className="launcher-empty"><AlertTriangle size={17} /> Open the Tauri desktop app to load saved applications.</div>
        ) : loadError ? (
          <div className="launcher-empty"><AlertTriangle size={17} /> Saved apps could not be loaded. Resolve the error above and reopen this module.</div>
        ) : apps.length === 0 ? (
          <div className="launcher-empty">
            <Blocks size={19} />
            <span>No apps saved yet. Add an executable above to create your first shortcut.</span>
          </div>
        ) : (
          <div className="launcher-app-list">
            {apps.map((entry) => (
              <article className="launcher-app-card" key={entry.executable}>
                <div className="launcher-app-icon"><Blocks size={18} /></div>
                <div className="launcher-app-details">
                  <h3>{entry.name}</h3>
                  <code title={entry.executable}>{entry.executable}</code>
                </div>
                <button
                  className="launcher-run-button"
                  type="button"
                  disabled={!desktopAvailable || removing === entry.executable}
                  onClick={() => {
                    setPendingLaunch(entry);
                    setLaunchError(null);
                    setError(null);
                    setNotice(null);
                  }}
                >
                  <Play size={13} fill="currentColor" /> LAUNCH
                </button>
                <button
                  className="launcher-remove-button"
                  type="button"
                  aria-label={`Remove ${entry.name}`}
                  title={`Remove ${entry.name}`}
                  disabled={!desktopAvailable || removing === entry.executable}
                  onClick={() => handleRemove(entry)}
                >
                  {removing === entry.executable ? <LoaderCircle size={14} className="spin" /> : <Trash2 size={14} />}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {pendingLaunch && (
        <div className="launcher-dialog-backdrop">
          <section className="launcher-dialog" role="dialog" aria-modal="true" aria-labelledby="launch-dialog-title">
            <div className="section-overline">USER CONFIRMATION REQUIRED</div>
            <h2 id="launch-dialog-title">Launch {pendingLaunch.name}?</h2>
            <p>This starts the saved executable directly. No shell is used.</p>
            <code title={pendingLaunch.executable}>{pendingLaunch.executable}</code>
            {launchError && <div className="steam-error" role="alert"><AlertTriangle size={15} />{launchError}</div>}
            <div className="launcher-dialog-actions">
              <button
                className="launcher-cancel-button"
                type="button"
                disabled={launching}
                onClick={() => setPendingLaunch(null)}
              >
                CANCEL
              </button>
              <button
                className="launcher-run-button"
                type="button"
                disabled={launching}
                onClick={confirmLaunch}
              >
                {launching ? <LoaderCircle size={14} className="spin" /> : <Play size={13} fill="currentColor" />}
                {launching ? "STARTING..." : "CONFIRM LAUNCH"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

type AudioJarvisStatus = {
  jarvisActive: boolean;
  jarvisState: string;
  ollamaActive: boolean;
  ollamaState: string;
  routingScriptExists: boolean;
  defaultSink: string;
  defaultSource: string;
  micMuted: boolean;
  outputVolume: string;
};

function AudioJarvisDeck() {
  const [status, setStatus] = useState<AudioJarvisStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const desktopAvailable = isControlCenterDesktop();

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await invoke<AudioJarvisStatus>("read_audio_jarvis_status"));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!desktopAvailable) {
      setLoading(false);
      return;
    }
    refresh();
  }, [desktopAvailable]);

  const applyProfile = async (profile: "gaming" | "music") => {
    if (busy) return;
    setBusy(`profile:${profile}`);
    setError(null);
    setNotice(null);
    try {
      const msg = await invoke<string>("set_audio_profile", { profile });
      setNotice(msg);
      await refresh();
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(null);
    }
  };

  const resetAudio = async () => {
    if (busy) return;
    setBusy("reset-audio");
    setError(null);
    setNotice(null);
    try {
      const msg = await invoke<string>("reset_pipewire_audio");
      setNotice(msg);
      await refresh();
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(null);
    }
  };

  const handleToggleMic = async () => {
    if (busy) return;
    setBusy("mic");
    setError(null);
    try {
      setStatus(await invoke<AudioJarvisStatus>("toggle_mic_mute"));
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(null);
    }
  };

  const controlJarvis = async (action: "start" | "stop" | "restart") => {
    if (busy) return;
    setBusy(`jarvis:${action}`);
    setError(null);
    setNotice(null);
    try {
      const updated = await invoke<AudioJarvisStatus>("control_jarvis_service", { action });
      setStatus(updated);
      setNotice(`jarvis-voice.service is now ${updated.jarvisState}.`);
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(null);
    }
  };

  const listenOnce = async () => {
    if (busy) return;
    setBusy("listen-once");
    setError(null);
    setNotice(null);
    try {
      const msg = await invoke<string>("trigger_jarvis_once");
      setNotice(msg);
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="system-workspace" aria-label="Audio routing and J.A.R.V.I.S. controls">
      <div className="system-status-panel">
        <div className="launcher-panel-heading">
          <div>
            <div className="section-overline">PIPEWIRE ROUTING &amp; HYPERX MIC</div>
            <h2>Single-PC Audio Deck</h2>
            <p>Switch WehttamSnaps PipeWire routing profiles, toggle microphone mute, or reset PipeWire/WirePlumber.</p>
          </div>
          <button className="system-refresh-button" type="button" onClick={refresh} disabled={!desktopAvailable || loading || !!busy}>
            {loading ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
            {loading ? "CHECKING..." : "REFRESH"}
          </button>
        </div>

        {!desktopAvailable && (
          <div className="steam-notice">
            <AlertTriangle size={15} />
            <span>Audio &amp; J.A.R.V.I.S. controls are available in the Tauri desktop app.</span>
          </div>
        )}
        {error && <div className="steam-error" role="alert"><AlertTriangle size={15} />{error}</div>}
        {notice && <div className="launcher-notice" role="status"><CheckCircle2 size={15} />{notice}</div>}

        {status && (
          <>
            <div className="system-stat-grid" aria-live="polite">
              <div><span>DEFAULT OUTPUT</span><strong>{status.defaultSink} ({status.outputVolume})</strong></div>
              <div><span>DEFAULT MIC</span><strong>{status.defaultSource}</strong></div>
              <div><span>MIC STATUS</span><strong>{status.micMuted ? "MUTED" : "LIVE / UNMUTED"}</strong></div>
              <div><span>ROUTING SCRIPT</span><strong>{status.routingScriptExists ? "READY" : "NOT FOUND"}</strong></div>
            </div>

            <div className="obs-scene-heading">
              <div>
                <div className="section-overline">ROUTING PROFILES &amp; QUICK ACTIONS</div>
                <h3>PipeWire Controls</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                <button type="button" className="obs-connect-button" onClick={() => applyProfile("gaming")} disabled={!!busy || !status.routingScriptExists}>
                  {busy === "profile:gaming" ? <LoaderCircle size={14} className="spin" /> : <Gamepad2 size={14} />}
                  GAMING PROFILE
                </button>
                <button type="button" className="obs-connect-button" onClick={() => applyProfile("music")} disabled={!!busy || !status.routingScriptExists}>
                  {busy === "profile:music_only" ? <LoaderCircle size={14} className="spin" /> : <Volume2 size={14} />}
                  CHILL / MUSIC
                </button>
                <button type="button" className="obs-connect-button" onClick={handleToggleMic} disabled={!!busy} style={status.micMuted ? { borderColor: "#ef4444", color: "#fca5a5" } : undefined}>
                  {busy === "mic" ? <LoaderCircle size={14} className="spin" /> : status.micMuted ? <MicOff size={14} /> : <Mic size={14} />}
                  {status.micMuted ? "UNMUTE MIC" : "MUTE MIC"}
                </button>
                <button type="button" className="obs-connect-button" onClick={resetAudio} disabled={!!busy}>
                  {busy === "reset-audio" ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
                  RESET PIPEWIRE
                </button>
              </div>
            </div>

            <div className="obs-scene-heading">
              <div>
                <div className="section-overline">DAEMON STATUS · JARVIS ({status.jarvisState.toUpperCase()}) · OLLAMA ({status.ollamaState.toUpperCase()})</div>
                <h3>J.A.R.V.I.S. Voice Assistant</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                <button type="button" className="obs-connect-button" onClick={listenOnce} disabled={!!busy}>
                  {busy === "listen-once" ? <LoaderCircle size={14} className="spin" /> : <AudioLines size={14} />}
                  LISTEN ONCE
                </button>
                {status.jarvisActive ? (
                  <>
                    <button type="button" className="obs-connect-button" onClick={() => controlJarvis("restart")} disabled={!!busy}>
                      {busy === "jarvis:restart" ? <LoaderCircle size={14} className="spin" /> : <RefreshCw size={14} />}
                      RESTART
                    </button>
                    <button type="button" className="obs-connect-button" onClick={() => controlJarvis("stop")} disabled={!!busy} style={{ borderColor: "#ef4444", color: "#fca5a5" }}>
                      {busy === "jarvis:stop" ? <LoaderCircle size={14} className="spin" /> : <MicOff size={14} />}
                      STOP DAEMON
                    </button>
                  </>
                ) : (
                  <button type="button" className="obs-connect-button" onClick={() => controlJarvis("start")} disabled={!!busy}>
                    {busy === "jarvis:start" ? <LoaderCircle size={14} className="spin" /> : <Mic size={14} />}
                    START DAEMON
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default App;
