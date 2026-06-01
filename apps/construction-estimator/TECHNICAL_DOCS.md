# Technical Documentation - Construction Estimator

## Architecture Overview

The application follows a **Model-View-Separation** pattern:

```
┌─────────────────────────────────────────┐
│         User Interface (UI)             │
│       MainForm.pas / MainForm.lfm       │
│   (Handles user input and display)      │
└────────────┬────────────────────────────┘
             │
             │ Data Flow
             ▼
┌─────────────────────────────────────────┐
│   Business Logic (Calculation Engine)   │
│    ConstructionCalculator.pas           │
│  (Pure calculation, unit-independent)   │
└─────────────────────────────────────────┘
             │
             ▼
        Data Structures
    (TRoomDimensions, TCostData)
```

## Module Breakdown

### 1. ConstructionCalculator.pas

**Purpose**: Core calculation engine independent of UI

**Key Classes**:

```pascal
TConstructionCalculator
├── SetRoomDimensions()      // Store room input
├── SetWallThickness()       // Select wall type
├── SetMeasurementUnit()     // Choose units (imperial/metric)
├── SetCostData()           // Enter material rates
├── CalculateEstimate()     // Run all calculations
├── GetCalculationResult()  // Retrieve numeric results
├── GetCostBreakdown()      // Retrieve cost data
└── GetXxxDisplay()         // Format results for display
```

**Key Structures**:

```pascal
TRoomDimensions = record
  Length: Double;          // in feet or meters
  Width: Double;
  Height: Double;
  NumDoors: Integer;
  DoorLength: Double;
  DoorHeight: Double;
  NumWindows: Integer;
  WindowLength: Double;
  WindowHeight: Double;
end;

TCalculationResult = record
  TotalWallLength: Double;   // Linear measurement
  WallVolume: Double;        // Cubic feet/meters
  BricksRequired: Integer;
  CementBagsRequired: Double;
  SandRequired: Double;      // Cubic feet/meters
  PlasterArea: Double;       // Square feet/meters
  PlasterMaterialRequired: Double;
  Wastage: Double;           // Percentage
end;

TCostData = record
  BrickRate: Double;         // Per unit
  CementRate: Double;        // Per 50kg bag
  SandRate: Double;         // Per cubic foot/meter
  PlasterRate: Double;      // Per cubic foot/meter
  LaborRate: Double;        // Per square foot/meter
end;

TCostBreakdown = record
  BrickCost: Double;
  CementCost: Double;
  SandCost: Double;
  PlasterCost: Double;
  LaborCost: Double;
  TotalMaterialCost: Double;
  GrandTotal: Double;
end;
```

**Calculation Methods** (Private):

- `CalculateBrickQuantity()` - Computes brick count
- `CalculateCementQuantity()` - Mortar cement calculation
- `CalculateSandQuantity()` - Mortar sand calculation
- `CalculatePlasterQuantity()` - Plaster material estimate
- `CalculateDoorWindowArea()` - Deduction calculation
- `ConvertToInches()` / `ConvertToFeet()` - Unit conversion
- `GetWallThicknessInInches()` - Current wall thickness
- `GetThicknessMultiplier()` - Material multiplier (1 or 2)

**Constants**:

```pascal
{ Brick Dimensions - Indian Standard }
BRICK_LENGTH_IN = 9.0;        { inches }
BRICK_WIDTH_IN = 4.5;         { inches }
BRICK_HEIGHT_IN = 3.0;        { inches }
BRICK_LENGTH_MM = 230.0;      { millimeters }
BRICK_WIDTH_MM = 115.0;
BRICK_HEIGHT_MM = 75.0;

{ Material Constants }
MORTAR_THICKNESS = 0.375;           { inches }
EFFECTIVE_BRICK_WITH_MORTAR_LENGTH = 10.0;  { inches }
EFFECTIVE_BRICK_WITH_MORTAR_HEIGHT = 3.375; { inches }
BRICKS_PER_SQ_FT = 10.0;           { Approximate }

{ Mortar Composition (1:4 ratio) }
CEMENT_MORTAR_RATIO = 1.0;
SAND_MORTAR_RATIO = 4.0;
CEMENT_BAGS_PER_CUBIC_FT = 0.35;

{ Plaster Constants }
PLASTER_THICKNESS_INCHES = 0.75;    { 3/4 inch }
PLASTER_THICKNESS_MM = 20.0;

{ Conversion Factors }
FEET_TO_INCHES = 12.0;
INCHES_TO_MM = 25.4;
FEET_TO_METERS = 0.3048;
CUBIC_FEET_TO_CUBIC_METERS = 0.0283168;
```

### 2. MainForm.pas & MainForm.lfm

**Purpose**: User interface and application flow

**Key Components**:

```pascal
TMainForm extends TForm
├── InputNotebook (TPageControl)
│   ├── RoomDimensionsTab (TTabSheet)
│   │   ├── Dimension spinners
│   │   ├── Door/window inputs
│   │   └── Wall thickness selection
│   ├── CostsTab (TTabSheet)
│   │   └── Material rate spinners
│   └── ResultsTab (TTabSheet)
│       ├── ResultsPanel (summary display)
│       └── ResultsMemo (detailed results)
├── ButtonPanel (Button controls)
│   ├── Calculate
│   ├── Clear
│   ├── Print
│   ├── Export CSV
│   └── Exit
├── StatusBar (Status display)
└── MainMenu (Menu system)
    ├── File (Export, Exit)
    ├── Edit (Clear)
    ├── View (Formulas)
    └── Help (About)
```

**Event Handlers**:

| Handler | Trigger | Action |
|---------|---------|--------|
| FormCreate | Application start | Initialize controls, set defaults |
| CalculateButtonClick | Calculate button | Validate input, run calculator |
| ClearButtonClick | Clear button | Reset all fields |
| PrintButtonClick | Print button | Send to printer |
| ExportButtonClick | Export button | Save as CSV |
| UnitComboBoxChange | Unit selection | Update labels, recalculate |
| FileExitMenuItemClick | File > Exit | Close application |
| HelpAboutMenuItemClick | Help > About | Show about dialog |
| ViewFormulasMenuItemClick | View > Formulas | Show formulas window |

## Data Flow Example

### Complete Calculation Workflow:

```
User Input
    ↓
Validation (ValidateInputs)
    ↓
Populate TRoomDimensions structure
    ↓
Populate TCostData structure
    ↓
FCalculator.SetRoomDimensions(Room)
FCalculator.SetWallThickness(Thickness)
FCalculator.SetMeasurementUnit(Unit)
FCalculator.SetCostData(Cost)
    ↓
FCalculator.CalculateEstimate()
    ├── CalculateBrickQuantity()
    ├── CalculateCementQuantity()
    ├── CalculateSandQuantity()
    ├── CalculatePlasterQuantity()
    └── Calculate cost breakdown
    ↓
DisplayResults()
    ├── Format all results
    ├── Build result text
    ├── Update display panel
    └── Show in Results tab
```

## Unit Conversion System

The application maintains two unit systems:

### Imperial (Feet & Inches)
```
Input:        Feet (decimal)
Calculations: Feet and inches
Storage:      Feet
Brick dims:   9" × 4.5" × 3"
Sand/Plaster: Cubic feet
```

### Metric (Meters & Millimeters)
```
Input:        Meters (decimal)
Calculations: Meters
Storage:      Meters
Brick dims:   230mm × 115mm × 75mm
Sand/Plaster: Cubic meters
```

**Conversion Factors**:
- 1 foot = 12 inches = 0.3048 meters
- 1 inch = 25.4 millimeters
- 1 cubic foot ≈ 0.02832 cubic meters

**Implementation**:
```pascal
procedure TConstructionCalculator.SetMeasurementUnit(Unit_: TMeasurementUnit);
begin
  FUnit := Unit_;
  if Unit_ = muMetric then
    FBrickDimensions.Length := BRICK_LENGTH_MM { Switch to metric }
  else
    FBrickDimensions.Length := BRICK_LENGTH_IN { Switch to imperial }
end;
```

## Calculation Formulas in Detail

### 1. Wall Perimeter & Area
```pascal
procedure CalculateBrickQuantity;
begin
  // Perimeter = 2 × (Length + Width)
  FResult.TotalWallLength := 2 * (FRoom.Length + FRoom.Width);

  // Gross Area = Perimeter × Height
  WallAreaSqFt := FResult.TotalWallLength * FRoom.Height;

  // Net Area = Gross - (Doors + Windows)
  FResult.NetWallArea := WallAreaSqFt - CalculateDoorWindowArea;
end;
```

### 2. Brick Quantity
```pascal
{
  Standard calculation:
  - ~10 bricks per square foot (includes mortar joints)
  - Adjusted for wall thickness (1x or 2x multiplier)
  - Add wastage percentage
}
BricksRequired := (NetWallArea / EffectiveBrickArea) × ThicknessMultiplier
BricksRequired := BricksRequired × (1 + Wastage/100)
```

### 3. Mortar (Cement & Sand)
```pascal
{
  Mortar composition: 1:4 (Cement:Sand)
  Mortar volume: ~20% of total wall volume
  
  Total parts = 1 + 4 = 5
  Cement part = 1/5 of mortar volume
  Sand part = 4/5 of mortar volume
}
MortarVolume := WallVolume × 0.20
CementVolume := MortarVolume × (1/5)
SandVolume := MortarVolume × (4/5)
CementBags := CementVolume × 0.35 { bags per cubic foot }
```

### 4. Plaster
```pascal
{
  Plaster thickness: 3/4 inch standard
  Area: Gross wall area (including doors/windows)
  Volume = Area × Thickness
}
PlasterArea := GrossWallArea
PlasterVolume := PlasterArea × (3/4 inch)
```

## Input Validation

**ValidateInputs() checks**:
1. Room dimensions > 0
2. Door dimensions > 0 (if doors specified)
3. Window dimensions > 0 (if windows specified)
4. Door/window dimensions < room dimensions (implicit)

## Error Handling

The application uses simple validation:
- ShowMessage() for user errors
- Try-except for I/O operations (printing, export)
- Input constraints (spinners with min/max values)

## Export Functionality

### CSV Export
```pascal
procedure SaveAsCSV;
begin
  WriteLn(CSVFile, 'Item,Quantity,Rate,Amount');
  WriteLn(CSVFile, Format('Bricks,%d,%.2f,%.2f',
    [Result.BricksRequired, Rate, Cost]));
  // ... more lines
end;
```

**CSV Format**:
```
Construction Material Cost Estimate - India
Generated: 2024-01-15 14:30:45

Item,Quantity,Rate,Amount
Bricks,6800,10.00,68000.00
Cement Bags,200.50,450.00,90225.00
Sand,150.45,100.00,15045.00
Plaster Material,45.30,150.00,6795.00
Labor,680.00,50.00,34000.00

Total Material Cost,,,180065.00
Grand Total,,,214065.00
```

## Extending the Application

### Adding a New Material

1. **In ConstructionCalculator.pas**:
```pascal
{ Add to TCostData }
TCostData = record
  // ... existing fields
  NewMaterialRate: Double;
end;

{ Add to TCalculationResult }
TCalculationResult = record
  // ... existing fields
  NewMaterialRequired: Double;
end;

{ Add calculation method }
procedure CalculateNewMaterial;
begin
  FResult.NewMaterialRequired := ...
end;

{ Call in CalculateEstimate }
procedure CalculateEstimate;
begin
  // ... existing calls
  CalculateNewMaterial;
  // ... add cost calculation
  FCostBreakdown.NewMaterialCost := FResult.NewMaterialRequired * FCostData.NewMaterialRate;
end;

{ Add getter for display }
function GetNewMaterialDisplay: string;
begin
  Result := Format('%.2f units', [FResult.NewMaterialRequired]);
end;
```

2. **In MainForm.pas**:
```pascal
{ Add control }
NewMaterialRateLabel: TLabel;
NewMaterialRateSpinEdit: TFloatSpinEdit;

{ Add in FormCreate }
NewMaterialRateSpinEdit.Value := 100;

{ Add in CalculateButtonClick }
Cost.NewMaterialRate := NewMaterialRateSpinEdit.Value;

{ Add in DisplayResults }
ResultText := ResultText + FCalculator.GetNewMaterialDisplay + LineEnding;
```

### Adding a New Unit System

1. **Add to TMeasurementUnit enum**:
```pascal
TMeasurementUnit = (muFeetInches, muMetric, muNewUnit);
```

2. **Add conversion factors**:
```pascal
const
  NEW_CONVERSION_FACTOR = ...
```

3. **Update SetMeasurementUnit**:
```pascal
if Unit_ = muNewUnit then
  // Convert brick dimensions
```

### Adding PDF Export

```pascal
uses lpreport, fpTTF;

procedure TMainForm.ExportPDF;
var
  Report: TFPReport;
begin
  Report := TFPReport.Create(nil);
  try
    Report.Title := 'Construction Estimate';
    // Add data to report
    Report.SaveToFile('estimate.pdf');
  finally
    Report.Free;
  end;
end;
```

## Performance Considerations

- **Calculation**: ~1-5ms (negligible)
- **UI Rendering**: ~50-100ms
- **File Operations**: ~100-500ms
- **Printing**: System-dependent (1-10 seconds)

**Optimization Tips**:
- Calculations are already optimized
- UI uses TPageControl for fast tab switching
- Consider lazy-loading for large datasets
- Caching could be added for repeated calculations

## Testing Checklist

- [ ] Test with imperial units
- [ ] Test with metric units
- [ ] Test with no doors/windows
- [ ] Test with multiple doors/windows
- [ ] Test single brick vs double brick
- [ ] Test CSV export
- [ ] Test print functionality
- [ ] Test form clear
- [ ] Test with zero/negative values (should fail validation)
- [ ] Test with very large room sizes
- [ ] Test with very small room sizes

## Debugging Tips

### Enable Debug Output
```pascal
{$IFDEF DEBUG}
WriteLn('Debug: Value = ', SomeValue);
{$ENDIF}
```

### Use Debugger
- Set breakpoints in Lazarus IDE
- F5 to run with debugger
- F8 to step through code
- Monitor variable values in Watch list

### Common Issues

**Calculation seems wrong**:
1. Verify input values
2. Check decimal precision (2 places default)
3. Confirm units selected
4. Review mortar/plaster constants

**UI not updating**:
1. Ensure DisplayResults() is called
2. Check component visibility
3. Verify Align properties

**Export not working**:
1. Check file permissions
2. Verify path exists
3. Ensure disk space
4. Try alternate location

## Code Style Guidelines

**Naming Conventions**:
```pascal
F prefix for fields:       FCalculator
Procedure/Function:        PascalCase
Constants:                 UPPERCASE_WITH_UNDERSCORES
Enumerations:             Type prefix (T), enum starts with 'wt' or similar
```

**Comments**:
```pascal
{ Single-line comments for brief notes }
(* Multi-line for detailed explanations **)

{ Formula: Area = Length × Width }
Result := Length * Width;
```

**Documentation**:
```pascal
{ Calculate total wall area
  Input: Room dimensions
  Output: Total wall area in sq ft }
procedure CalculateWallArea;
```

## Version History

### Version 1.0
- Initial release
- Complete calculation engine
- UI with tabbed interface
- CSV export
- Print functionality
- Formulas & assumptions display

### Future Versions
- PDF export
- Multi-language support
- Advanced materials
- Cloud sync
- Database integration
- Mobile version

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Status**: Current
