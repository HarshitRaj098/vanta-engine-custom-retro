# **App Name**: VantaEngine

## Core Features:

- Lifecycle Process Manager: Spawn, monitor, and kill multiple runtimes including Node.js, Python, and Go through a child_process backend.
- Virtual PTY Terminal: A low-latency console powered by xterm.js and node-pty that streams live runtime outputs directly to the UI.
- Live Workspace Observer: Automated file-watching system using chokidar to trigger hot-reloads and runtime re-executions upon script changes.
- Universal Preview Pipeline: Dynamic preview windows that handle varying output formats including React frames, Python CLI text, and Node inspector tools.
- Diagnostic AI Tool: Generative AI reasoning engine that analyzes runtime stdout/stderr logs and terminal state to propose automated code fixes.
- Machine Event Bus: Centralized messaging layer based on RxJS to synchronize runtime statuses, FS changes, and UI state transitions.
- Health Matrix Dashboard: A high-fidelity monitoring interface tracking process PIDs, port usage, and memory consumption in real-time.

## Style Guidelines:

- The palette is based on 'Core Machinery'. Primary: High-contrast Electric Blue (#1A80FF). Background: Deep Matte Carbon (#0D0E10) providing a focus-intensive workspace environment. Accent: Neon Cyan (#00E5FF) used exclusively for active data streams and critical state changes.
- A technical font pairing: 'Space Grotesk' for high-impact headlines and system statuses (sans-serif); 'Source Code Pro' for all terminal readouts and workspace operations (monospace).
- Monolinear, blueprint-style icons that represent processes, hardware runtimes, and electrical data flow.
- An uncompromising modular grid inspired by dashboard cockpit design, with heavy emphasis on sidebar 'status racks' and expansive terminal panels.
- Aggressive, ultra-fast transitions with technical scanning-line effects when runtimes are spawned or processes refreshed.