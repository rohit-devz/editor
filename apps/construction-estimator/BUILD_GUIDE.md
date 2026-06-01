# Build & Deployment Guide

## System Requirements

### Minimum Specifications
- **OS**: Windows 7+, Linux (any recent distro), macOS 10.9+
- **RAM**: 256 MB
- **Disk**: 100 MB (for Lazarus + source code)
- **CPU**: 1 GHz processor or faster

### Development Tools Required
- **Free Pascal**: 3.2.0 or later
- **Lazarus IDE**: 2.0.0 or later (or use command-line compiler)

## Installation by Platform

### Windows

#### Option 1: Using Lazarus IDE (Recommended)

1. **Download Lazarus**
   - Visit: https://www.lazarus-ide.org/
   - Download "Lazarus Full" for Windows
   - Choose 32-bit or 64-bit version

2. **Install Lazarus**
   - Run installer
   - Accept default installation path
   - Install additional components if prompted

3. **Open Project**
   ```
   File → Open Project
   Navigate to: apps/construction-estimator/src/ConstructionEstimator.lpr
   Click Open
   ```

4. **Build**
   ```
   Run → Build All (or press Ctrl+F9)
   ```

5. **Executable Location**
   ```
   apps/construction-estimator/src/ConstructionEstimator.exe
   ```

#### Option 2: Command Line (Windows 10+)

```batch
REM Install chocolatey first (if not installed)
REM Then:
choco install lazarus

cd apps\construction-estimator\src
lazbuild ConstructionEstimator.lpr

REM Run executable
ConstructionEstimator.exe
```

### Linux

#### Ubuntu / Debian

```bash
# Install Free Pascal and Lazarus
sudo apt-get update
sudo apt-get install fpc lazarus

# Compile
cd apps/construction-estimator/src
lazbuild ConstructionEstimator.lpr

# Run
./ConstructionEstimator
```

#### Fedora / RHEL / CentOS

```bash
# Install Free Pascal and Lazarus
sudo dnf install fpc lazarus

# Compile
cd apps/construction-estimator/src
lazbuild ConstructionEstimator.lpr

# Run
./ConstructionEstimator
```

#### Arch Linux

```bash
# Install from AUR
yay -S lazarus

# Compile
cd apps/construction-estimator/src
lazbuild ConstructionEstimator.lpr

# Run
./ConstructionEstimator
```

### macOS

#### Using Homebrew (Recommended)

```bash
# Install Homebrew if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Lazarus
brew install lazarus

# Compile
cd apps/construction-estimator/src
lazbuild ConstructionEstimator.lpr

# Run
./ConstructionEstimator
```

#### Manual Installation

1. Download Lazarus from https://www.lazarus-ide.org/
2. Install following on-screen instructions
3. Compile as shown above

## Build Process Explained

### What is `lazbuild`?

`lazbuild` is the Lazarus command-line compiler tool. It:
- Reads the .lpi project file
- Compiles all units in dependency order
- Links the executable
- Places output in configured directory

### Build Stages

```
1. Parse .lpi project configuration
   ↓
2. Compile MainForm.pas
   ├── Reads MainForm.lfm
   ├── Compiles UI definitions
   └── Generates form code
   ↓
3. Compile ConstructionCalculator.pas
   ├── Pure calculation unit
   └── No external dependencies
   ↓
4. Compile ConstructionEstimator.lpr (main program)
   ├── Links all units
   ├── Links LCL library
   └── Generates executable
   ↓
5. Output executable
   Windows:  ConstructionEstimator.exe
   Linux:    ConstructionEstimator
   macOS:    ConstructionEstimator
```

### Output Files

After compilation:
```
src/
├── ConstructionEstimator.exe     (Windows executable)
├── ConstructionEstimator         (Linux/Mac executable)
├── lib/                          (Object files)
├── ConstructionEstimator.res     (Resource file)
└── ConstructionEstimator.lpr     (Original source)
```

## Compilation Options

### Standard Build
```bash
lazbuild ConstructionEstimator.lpi
```

### Release Build (Optimized)
```bash
lazbuild -B ConstructionEstimator.lpi
```

### Clean Build
```bash
lazbuild --clean ConstructionEstimator.lpi
lazbuild ConstructionEstimator.lpi
```

### With Debug Info
```bash
lazbuild -g ConstructionEstimator.lpi
```

### Verbose Output
```bash
lazbuild -v ConstructionEstimator.lpi
```

## Troubleshooting Build Issues

### Problem: "Unit not found: Interfaces"
**Solution**: 
- Ensure Lazarus is properly installed
- On Linux: `sudo apt-get install lazarus`
- Check PATH includes Lazarus bin directory

### Problem: "FPC not found"
**Solution**: 
- Free Pascal is required but not installed
- Windows: Use Lazarus "Full" installer
- Linux: `sudo apt-get install fpc`
- Verify installation: `fpc -v`

### Problem: "ConstructionEstimator.exe not found after build"
**Solution**: 
- Check compilation succeeded (no errors)
- Look in `src/` directory, not root
- On Linux/Mac, it's just `ConstructionEstimator` without extension

### Problem: Linking errors
**Solution**: 
- Ensure MainForm.lfm exists in src/ directory
- Check all .pas files are present
- Try clean build: `lazbuild --clean ConstructionEstimator.lpi`

### Problem: Form won't load at runtime
**Solution**: 
- MainForm.lfm must be in same directory as MainForm.pas
- Rebuild after moving files
- Check relative paths in project

## Creating Portable Version

### Windows - Create Portable Executable

1. Compile as normal
2. Create `ConstructionEstimator/` folder
3. Copy to it:
   ```
   - ConstructionEstimator.exe
   - Any needed DLL files (usually none for basic build)
   ```
4. Create `run.bat`:
   ```batch
   @echo off
   ConstructionEstimator.exe
   pause
   ```
5. Zip and distribute

### Linux - Create AppImage

```bash
# Requires linuxdeploy
linuxdeploy -e ./ConstructionEstimator -d ./ConstructionEstimator.desktop -i ./icon.png --appimage

# Creates: ConstructionEstimator-x86_64.AppImage
```

### macOS - Create App Bundle

```bash
# Create app structure
mkdir -p ConstructionEstimator.app/Contents/{MacOS,Resources}

# Copy executable
cp ConstructionEstimator ConstructionEstimator.app/Contents/MacOS/

# Create Info.plist
cat > ConstructionEstimator.app/Contents/Info.plist << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>ConstructionEstimator</string>
    <key>CFBundleIdentifier</key>
    <string>com.example.construction-estimator</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>Construction Estimator</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleVersion</key>
    <string>1.0</string>
</dict>
</plist>
EOF

# Make it executable
chmod +x ConstructionEstimator.app/Contents/MacOS/ConstructionEstimator

# Create dmg (optional)
hdiutil create -volname "ConstructionEstimator" -srcfolder ./ConstructionEstimator.app -ov -format UDZO ConstructionEstimator.dmg
```

## Distributing Your Build

### Create Release Package

```
ConstructionEstimator_v1.0/
├── README.md
├── QUICK_START.md
├── ConstructionEstimator.exe (or binary for OS)
├── Sample_Estimate.csv
└── LICENSE.txt
```

### Packaging Commands

**Windows (ZIP)**
```batch
cd ..
powershell Compress-Archive -Path "construction-estimator" -DestinationPath "ConstructionEstimator_v1.0.zip"
```

**Linux/Mac (TAR.GZ)**
```bash
cd ..
tar -czf ConstructionEstimator_v1.0.tar.gz construction-estimator/
```

## Continuous Integration Setup

### GitHub Actions Example

Create `.github/workflows/build.yml`:

```yaml
name: Build

on: [push, pull_request]

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Install Lazarus
      uses: gcarreno/setup-lazarus@v3.2
    
    - name: Build
      run: |
        cd apps/construction-estimator/src
        lazbuild ConstructionEstimator.lpi
    
    - name: Upload Artifact
      uses: actions/upload-artifact@v2
      with:
        name: ${{ runner.os }}-build
        path: apps/construction-estimator/src/ConstructionEstimator*
```

## Version Management

### Update Version Number

1. **In ConstructionCalculator.pas**:
   - Add version constant
   - Update in GetAssumptionsText()

2. **In MainForm.pas**:
   - Update ShowAbout() with new version

3. **In ConstructionEstimator.lpi**:
   ```xml
   <StringTable ProductVersion="1.1.0.0"/>
   ```

### Maintain Changelog

```markdown
## Version 1.1 (2024-Q2)
- Added PDF export
- Fixed calculation for corner walls
- Improved UI responsiveness
- Added Hindi language support

## Version 1.0 (2024-Q1)
- Initial release
- Complete calculation engine
- CSV export
```

## Performance Optimization

### For Faster Builds

1. **Incremental Compilation**
   ```bash
   lazbuild ConstructionEstimator.lpi
   ```
   (Only recompiles changed files)

2. **Parallel Compilation** (requires FPC 3.3+)
   ```bash
   fpc -B -j4 ConstructionEstimator.lpr
   ```

3. **Strip Debug Symbols** (release build)
   ```bash
   strip ConstructionEstimator
   ```

### For Smaller Executable

```bash
# Compile without debug info
lazbuild --ws=gtk2 ConstructionEstimator.lpi

# Strip executable
strip ConstructionEstimator
# Result: ~3-5 MB executable
```

## Deployment Checklist

- [ ] All source files present
- [ ] Compilation successful (no errors/warnings)
- [ ] Test on target platform
- [ ] Test all features:
  - [ ] Room calculations
  - [ ] CSV export
  - [ ] Print functionality
  - [ ] Unit conversion
- [ ] Update version number
- [ ] Create release notes
- [ ] Package distribution files
- [ ] Test extracted package works
- [ ] Verify file permissions (execute bit on Linux/Mac)

## Support for End Users

### Provide These Files
1. Compiled executable
2. README.md (features & use)
3. QUICK_START.md (getting started)
4. Sample estimate files

### Installer Creation (Windows)

Using NSIS (advanced):

```nsis
Name "Construction Estimator"
OutFile "ConstructionEstimator_Setup.exe"
InstallDir "$PROGRAMFILES\ConstructionEstimator"

Section "Install"
  SetOutPath "$INSTDIR"
  File "ConstructionEstimator.exe"
  File "README.md"
  CreateShortCut "$SMPROGRAMS\ConstructionEstimator.lnk" "$INSTDIR\ConstructionEstimator.exe"
SectionEnd
```

## Building on Different Architectures

### 32-bit Build (Windows)
```bash
lazbuild -WW --widgetset=win32 ConstructionEstimator.lpi
```

### 64-bit Build (Windows)
```bash
lazbuild -WW --widgetset=win64 ConstructionEstimator.lpi
```

### ARM Build (Raspberry Pi)
```bash
# On Pi or with cross-compiler
lazbuild --cpu=arm ConstructionEstimator.lpi
```

## Troubleshooting Deployment

### Executable won't run
- Check OS compatibility (Windows/Linux/Mac)
- Verify architecture (32-bit vs 64-bit)
- Check for missing runtime libraries

### Form looks wrong on different machine
- Different screen DPI
- Different font availability
- Different theme

### CSV export creates empty files
- Check disk permissions
- Verify file path is writable
- Check available disk space

---

## Quick Reference

| Task | Command |
|------|---------|
| Build | `lazbuild ConstructionEstimator.lpi` |
| Clean build | `lazbuild --clean ConstructionEstimator.lpi` |
| Open in IDE | `lazarus ConstructionEstimator.lpi` |
| Check FPC version | `fpc -v` |
| Create portable exe | Copy exe file, distribute with batch script |
| Package Linux | `tar -czf app.tar.gz folder/` |
| Package Windows | `zip -r app.zip folder/` |

---

**Guide Version**: 1.0  
**Last Updated**: 2024  
**Status**: Current
