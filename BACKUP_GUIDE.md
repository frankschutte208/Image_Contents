# Image Describe - Backup Guide

This guide explains how to use the automated backup scripts for your Image Describe application.

## Available Backup Scripts

### 1. `backup.bat` (Windows Batch File)
- **Usage**: Double-click or run from command prompt
- **Features**: Interactive prompts for version and description
- **Compatibility**: Windows Command Prompt

### 2. `backup.ps1` (PowerShell Script)
- **Usage**: `.\backup.ps1` or `powershell -ExecutionPolicy Bypass -File backup.ps1`
- **Features**: Enhanced with parameters and better error handling
- **Compatibility**: PowerShell (Windows 10+)

## How to Use

### Method 1: Interactive Backup (Recommended)
```bash
# Run the batch file
backup.bat

# Or run the PowerShell script
.\backup.ps1
```

### Method 2: Command Line Backup (PowerShell)
```powershell
# Quick backup with auto-versioning
.\backup.ps1 -Force

# Backup with custom version and description
.\backup.ps1 -Version "1.2.0" -Description "Added batch processing features"

# Force backup even with no changes
.\backup.ps1 -Force -Version "1.1.5" -Description "Minor bug fixes"
```

## What the Scripts Do

1. **Check Repository Status**
   - Verifies you're in a git repository
   - Checks if remote origin is configured
   - Shows current repository information

2. **Display Current State**
   - Shows last backup date and message
   - Displays current version tag
   - Lists all changed files

3. **Interactive Prompts**
   - Asks for confirmation to proceed
   - Suggests next version number (auto-increments patch version)
   - Prompts for change description

4. **Execute Backup**
   - Adds all changes to git
   - Commits with version and description
   - Creates a version tag
   - Pushes to GitHub repository

5. **Show Results**
   - Confirms successful backup
   - Displays recent commits
   - Shows repository URL and version info

## Version Numbering

The scripts use semantic versioning (SemVer):
- **Major.Minor.Patch** (e.g., 1.2.3)
- Auto-suggests next patch version (1.2.3 → 1.2.4)
- You can override with any version number

## Examples

### First Backup
```
Suggested version: 1.0.0
Description: Initial release with basic image description features
```

### Feature Addition
```
Suggested version: 1.1.0
Description: Added GPU acceleration and performance optimizations
```

### Bug Fix
```
Suggested version: 1.1.1
Description: Fixed image resizing issue with large files
```

### Major Update
```
Version: 2.0.0
Description: Complete UI redesign with batch processing support
```

## Troubleshooting

### "Not a git repository" Error
- Make sure you're running the script from the project root directory
- Run `git init` if needed

### "No remote origin found" Error
- Run: `git remote add origin https://github.com/frankschutte208/Image_Contents.git`

### "No changes detected" Message
- The script detects when there are no changes to commit
- Use `-Force` parameter to create a version anyway

### PowerShell Execution Policy Error
```powershell
# Allow script execution (run as Administrator)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Or run with bypass
powershell -ExecutionPolicy Bypass -File backup.ps1
```

## Repository Information

- **GitHub Repository**: https://github.com/frankschutte208/Image_Contents
- **Default Branch**: main
- **Backup Location**: All files are backed up to GitHub

## Best Practices

1. **Run backup regularly** after making significant changes
2. **Use descriptive messages** for your commits
3. **Follow semantic versioning** for consistent releases
4. **Test your changes** before backing up
5. **Keep the repository clean** with proper .gitignore

## Quick Commands

```bash
# Quick backup (auto-everything)
.\backup.ps1 -Force

# Backup with custom info
.\backup.ps1 -Version "1.5.0" -Description "Major UI improvements" -Force

# Check current status
git status
git log --oneline -5
```
