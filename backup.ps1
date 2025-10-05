# Image Describe Backup Tool - PowerShell Version
param(
    [string]$Version = "",
    [string]$Description = "",
    [switch]$Force
)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "           Image Describe Backup Tool" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in a git repository
if (-not (Test-Path ".git")) {
    Write-Host "Error: Not a git repository. Please run this script from the root of your project." -ForegroundColor Red
    exit 1
}

# Check if remote origin is set
try {
    $remoteUrl = git remote get-url origin 2>$null
    if (-not $remoteUrl) {
        Write-Host "Error: No remote origin found. Please set up the remote repository first." -ForegroundColor Red
        Write-Host "Run: git remote add origin https://github.com/frankschutte208/Image_Contents.git" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "Error: No remote origin found. Please set up the remote repository first." -ForegroundColor Red
    Write-Host "Run: git remote add origin https://github.com/frankschutte208/Image_Contents.git" -ForegroundColor Yellow
    exit 1
}

Write-Host "Current remote repository: $remoteUrl" -ForegroundColor Green
Write-Host ""

# Get last commit information
try {
    $lastBackup = git log -1 --format="%cd" --date=format:"%Y-%m-%d %H:%M:%S" 2>$null
    $lastMessage = git log -1 --format="%s" 2>$null
    
    if (-not $lastBackup) {
        $lastBackup = "No commits yet"
        $lastMessage = "Initial commit"
    }
} catch {
    $lastBackup = "No commits yet"
    $lastMessage = "Initial commit"
}

# Get current version
try {
    $currentVersion = git describe --abbrev=0 --tags 2>$null
    if (-not $currentVersion) {
        $currentVersion = "No version tags yet"
    }
} catch {
    $currentVersion = "No version tags yet"
}

Write-Host "Last Backup Information:" -ForegroundColor Yellow
Write-Host "-----------------------"
Write-Host "Date: $lastBackup"
Write-Host "Message: $lastMessage"
Write-Host "Current Version: $currentVersion"
Write-Host ""

# Show changed files
Write-Host "Changed Files:" -ForegroundColor Yellow
Write-Host "-------------"
git status -s
Write-Host ""

# Check if there are any changes to commit
$hasChanges = $false
try {
    $diffResult = git diff --quiet; $diffCachedResult = git diff --cached --quiet
    if ($LASTEXITCODE -eq 0 -and $diffCachedResult -eq 0) {
        Write-Host "No changes detected. Nothing to backup." -ForegroundColor Yellow
        Write-Host ""
        if (-not $Force) {
            $forceBackup = Read-Host "Do you want to force create a new version anyway? (y/n)"
            if ($forceBackup -ne "y" -and $forceBackup -ne "Y") {
                Write-Host "Backup cancelled." -ForegroundColor Red
                exit 0
            }
        }
    } else {
        $hasChanges = $true
    }
} catch {
    $hasChanges = $true
}

# Ask if user wants to proceed with backup
if (-not $Force) {
    $proceed = Read-Host "Do you want to backup these changes to Image_Contents? (y/n)"
    if ($proceed -ne "y" -and $proceed -ne "Y") {
        Write-Host "Backup cancelled." -ForegroundColor Red
        exit 0
    }
}

# Determine version number
if (-not $Version) {
    $suggestedVersion = "1.0.0"
    if ($currentVersion -ne "No version tags yet") {
        $versionParts = $currentVersion -replace "v", "" -split "\."
        if ($versionParts.Count -eq 3) {
            $patch = [int]$versionParts[2] + 1
            $suggestedVersion = "$($versionParts[0]).$($versionParts[1]).$patch"
        }
    }
    
    Write-Host ""
    Write-Host "Suggested version: $suggestedVersion" -ForegroundColor Green
    $Version = Read-Host "Enter new version number [$suggestedVersion]"
    if (-not $Version) {
        $Version = $suggestedVersion
    }
}

# Get description
if (-not $Description) {
    Write-Host ""
    Write-Host "Enter a brief description of your changes"
    Write-Host "Example: 'Added GPU acceleration and performance optimizations'"
    $Description = Read-Host "Description"
    if (-not $Description) {
        Write-Host "Error: Description is required" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "Summary of Backup:" -ForegroundColor Yellow
Write-Host "-----------------"
Write-Host "Repository: https://github.com/frankschutte208/Image_Contents"
Write-Host "Version: v$Version"
Write-Host "Description: $Description"
Write-Host ""

if (-not $Force) {
    $confirm = Read-Host "Proceed with backup? (y/n)"
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        Write-Host "Backup cancelled." -ForegroundColor Red
        exit 0
    }
}

Write-Host ""
Write-Host "Processing backup to Image_Contents..." -ForegroundColor Green
Write-Host ""

# Add and commit changes
Write-Host "Adding files..." -ForegroundColor Cyan
git add .

Write-Host "Committing changes..." -ForegroundColor Cyan
git commit -m "v$Version - $Description"

Write-Host "Creating tag..." -ForegroundColor Cyan
git tag -a "v$Version" -m "Version $Version - $Description"

# Push changes
Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
git push origin main
git push --tags

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "Image Describe backup completed successfully!" -ForegroundColor Green
Write-Host "- Repository: https://github.com/frankschutte208/Image_Contents" -ForegroundColor Green
Write-Host "- New version: v$Version" -ForegroundColor Green
Write-Host "- Description: $Description" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""

# Show recent commits
Write-Host "Recent Commits:" -ForegroundColor Yellow
Write-Host "--------------"
git log --oneline -5

Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
