# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A desktop Pomodoro timer application built with Electron. Features work/break cycles (25min/5min), system tray integration, and desktop notifications.

## Commands

```bash
npm start        # Run in development mode
npm run build    # Build Windows executable
```

## Architecture

The app follows the standard Electron three-process model:

- **Main Process** (`main.js`): Creates BrowserWindow, manages system tray, handles IPC for notifications, controls app lifecycle
- **Preload** (`preload.js`): Exposes safe API to renderer via contextBridge
- **Renderer** (`renderer.js`): UI logic, timer countdown, pomodoro state management

Key behaviors:
- Window minimizes to system tray instead of closing
- Double-click tray icon to restore window
- System notifications fire when timer completes
- Work mode (25min) and break mode (5min) auto-switch

## Build Configuration

Uses electron-builder with portable target. The built exe is stored in `build-output/win-unpacked/`.