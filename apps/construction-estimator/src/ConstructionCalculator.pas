unit ConstructionCalculator;

{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils, Math;

type
  { Enumeration for wall thickness types }
  TWallThickness = (wtSingleBrick, wtDoubleBrick);

  { Enumeration for measurement units }
  TMeasurementUnit = (muFeetInches, muMetric);

  { Structure to hold brick dimensions }
  TBrickDimensions = record
    Length: Double;  { in inches or mm }
    Width: Double;   { in inches or mm }
    Height: Double;  { in inches or mm }
  end;

  { Structure to hold room dimensions }
  TRoomDimensions = record
    Length: Double;        { in feet or meters }
    Width: Double;         { in feet or meters }
    Height: Double;        { in feet or meters }
    NumDoors: Integer;
    DoorLength: Double;   { in feet or meters }
    DoorHeight: Double;   { in feet or meters }
    NumWindows: Integer;
    WindowLength: Double; { in feet or meters }
    WindowHeight: Double; { in feet or meters }
  end;

  { Structure to hold calculation results }
  TCalculationResult = record
    TotalWallLength: Double;        { Linear feet/meters }
    WallThickness: Double;          { Inches or mm }
    WallVolume: Double;             { Cubic feet or cubic meters }
    NetWallArea: Double;            { Square feet or square meters (after doors/windows) }
    GrossPaintArea: Double;         { Gross area for plastering }
    BricksRequired: Integer;        { Number of bricks }
    CementBagsRequired: Double;     { Number of cement bags (50kg) }
    SandRequired: Double;           { Cubic feet or cubic meters }
    PlasterArea: Double;            { Square feet or square meters }
    PlasterMaterialRequired: Double; { Cubic feet or cubic meters }
    Wastage: Double;                { Wastage percentage (default 5%) }
  end;

  { Structure to hold cost data }
  TCostData = record
    BrickRate: Double;              { Rate per brick }
    CementRate: Double;             { Rate per bag }
    SandRate: Double;               { Rate per cubic foot/meter }
    PlasterRate: Double;            { Rate per cubic foot/meter }
    LaborRate: Double;              { Rate per square foot/meter }
  end;

  { Structure to hold cost breakdown }
  TCostBreakdown = record
    BrickCost: Double;
    CementCost: Double;
    SandCost: Double;
    PlasterCost: Double;
    LaborCost: Double;
    TotalMaterialCost: Double;
    GrandTotal: Double;
  end;

  { Main calculator class }
  TConstructionCalculator = class(TObject)
  private
    FRoom: TRoomDimensions;
    FWallThickness: TWallThickness;
    FUnit: TMeasurementUnit;
    FWastagePercentage: Double;
    FBrickDimensions: TBrickDimensions;
    FResult: TCalculationResult;
    FCostData: TCostData;
    FCostBreakdown: TCostBreakdown;

    { Helper methods }
    function ConvertToInches(Value: Double): Double;
    function ConvertToFeet(Value: Double): Double;
    function GetWallThicknessInInches: Double;
    function GetThicknessMultiplier: Double;
    procedure CalculateBrickQuantity;
    procedure CalculateCementQuantity;
    procedure CalculateSandQuantity;
    procedure CalculatePlasterQuantity;
    function CalculateDoorWindowArea: Double;

  public
    constructor Create;
    destructor Destroy; override;

    { Public methods }
    procedure SetRoomDimensions(const Room: TRoomDimensions);
    procedure SetWallThickness(Thickness: TWallThickness);
    procedure SetMeasurementUnit(Unit_: TMeasurementUnit);
    procedure SetWastagePercentage(Percentage: Double);
    procedure SetCostData(const Cost: TCostData);
    procedure CalculateEstimate;
    function GetCalculationResult: TCalculationResult;
    function GetCostBreakdown: TCostBreakdown;

    { Getter methods for display }
    function GetTotalWallLengthDisplay: string;
    function GetWallThicknessDisplay: string;
    function GetWallVolumeDisplay: string;
    function GetBricksRequiredDisplay: string;
    function GetCementRequiredDisplay: string;
    function GetSandRequiredDisplay: string;
    function GetPlasterAreaDisplay: string;
    function GetPlasterMaterialDisplay: string;
    function GetNetWallAreaDisplay: string;
    function GetGrossPaintAreaDisplay: string;

    { Cost display methods }
    function GetCostBreakdownHTML: string;
    function GetFormulaReference: string;
    function GetAssumptionsText: string;
  end;

implementation

const
  { Standard Indian brick dimensions (in inches) }
  BRICK_LENGTH_IN = 9.0;
  BRICK_WIDTH_IN = 4.5;
  BRICK_HEIGHT_IN = 3.0;

  { Standard Indian brick dimensions (in mm) }
  BRICK_LENGTH_MM = 230.0;
  BRICK_WIDTH_MM = 115.0;
  BRICK_HEIGHT_MM = 75.0;

  { Conversion factors }
  FEET_TO_INCHES = 12.0;
  INCHES_TO_MM = 25.4;
  FEET_TO_METERS = 0.3048;
  CUBIC_FEET_TO_CUBIC_METERS = 0.0283168;

  { Material constants }
  MORTAR_THICKNESS = 0.375; { inches or mm equivalent }
  EFFECTIVE_BRICK_WITH_MORTAR_LENGTH = 10.0; { inches }
  EFFECTIVE_BRICK_WITH_MORTAR_HEIGHT = 3.375; { inches }
  BRICKS_PER_SQ_FT = 10.0; { Approximate }

  { Cement mortar composition }
  CEMENT_MORTAR_RATIO = 1.0; { 1:4 cement to sand ratio = 1 part cement }
  SAND_MORTAR_RATIO = 4.0; { 1:4 cement to sand ratio = 4 parts sand }

  { Cement bags per cubic foot of mortar }
  CEMENT_BAGS_PER_CUBIC_FT = 0.35; { 50kg bag }

  { Plaster composition }
  PLASTER_THICKNESS_INCHES = 0.75; { 3/4 inch standard plaster }
  PLASTER_THICKNESS_MM = 20.0;

constructor TConstructionCalculator.Create;
begin
  inherited Create;
  FWastagePercentage := 5.0; { Default 5% wastage }

  { Initialize brick dimensions for imperial units }
  FBrickDimensions.Length := BRICK_LENGTH_IN;
  FBrickDimensions.Width := BRICK_WIDTH_IN;
  FBrickDimensions.Height := BRICK_HEIGHT_IN;

  { Set default unit }
  FUnit := muFeetInches;
  FWallThickness := wtSingleBrick;

  { Initialize cost data }
  FCostData.BrickRate := 0;
  FCostData.CementRate := 0;
  FCostData.SandRate := 0;
  FCostData.PlasterRate := 0;
  FCostData.LaborRate := 0;
end;

destructor TConstructionCalculator.Destroy;
begin
  inherited Destroy;
end;

procedure TConstructionCalculator.SetRoomDimensions(const Room: TRoomDimensions);
begin
  FRoom := Room;
end;

procedure TConstructionCalculator.SetWallThickness(Thickness: TWallThickness);
begin
  FWallThickness := Thickness;
end;

procedure TConstructionCalculator.SetMeasurementUnit(Unit_: TMeasurementUnit);
begin
  FUnit := Unit_;
  if Unit_ = muMetric then
  begin
    { Update brick dimensions to metric }
    FBrickDimensions.Length := BRICK_LENGTH_MM;
    FBrickDimensions.Width := BRICK_WIDTH_MM;
    FBrickDimensions.Height := BRICK_HEIGHT_MM;
  end
  else
  begin
    { Update brick dimensions to imperial }
    FBrickDimensions.Length := BRICK_LENGTH_IN;
    FBrickDimensions.Width := BRICK_WIDTH_IN;
    FBrickDimensions.Height := BRICK_HEIGHT_IN;
  end;
end;

procedure TConstructionCalculator.SetWastagePercentage(Percentage: Double);
begin
  FWastagePercentage := Percentage;
end;

procedure TConstructionCalculator.SetCostData(const Cost: TCostData);
begin
  FCostData := Cost;
end;

function TConstructionCalculator.ConvertToInches(Value: Double): Double;
begin
  if FUnit = muMetric then
    Result := Value * INCHES_TO_MM / 25.4
  else
    Result := Value * FEET_TO_INCHES;
end;

function TConstructionCalculator.ConvertToFeet(Value: Double): Double;
begin
  if FUnit = muMetric then
    Result := Value / FEET_TO_METERS
  else
    Result := Value;
end;

function TConstructionCalculator.GetWallThicknessInInches: Double;
begin
  case FWallThickness of
    wtSingleBrick: Result := FBrickDimensions.Width; { 4.5 inches or 115mm }
    wtDoubleBrick: Result := FBrickDimensions.Width * 2; { 9 inches or 230mm }
  else
    Result := FBrickDimensions.Width;
  end;
end;

function TConstructionCalculator.GetThicknessMultiplier: Double;
begin
  { Double brick walls require approximately 2x materials }
  case FWallThickness of
    wtSingleBrick: Result := 1.0;
    wtDoubleBrick: Result := 2.0;
  else
    Result := 1.0;
  end;
end;

function TConstructionCalculator.CalculateDoorWindowArea: Double;
var
  DoorArea: Double;
  WindowArea: Double;
begin
  DoorArea := FRoom.NumDoors * FRoom.DoorLength * FRoom.DoorHeight;
  WindowArea := FRoom.NumWindows * FRoom.WindowLength * FRoom.WindowHeight;
  Result := DoorArea + WindowArea;
end;

procedure TConstructionCalculator.CalculateBrickQuantity;
var
  WallAreaSqFt: Double;
  BricksRequired: Double;
  EffectiveBrickArea: Double;
begin
  { Calculate total wall area (all 4 walls) }
  { Perimeter = 2 * (Length + Width) }
  FResult.TotalWallLength := 2 * (FRoom.Length + FRoom.Width);

  { Wall area = Perimeter * Height }
  WallAreaSqFt := FResult.TotalWallLength * FRoom.Height;

  { Subtract door and window area }
  FResult.GrossPaintArea := WallAreaSqFt;
  FResult.NetWallArea := WallAreaSqFt - CalculateDoorWindowArea;

  { Standard brick calculation: approximately 10 bricks per square foot }
  { Accounting for mortar joints }
  EffectiveBrickArea := (EFFECTIVE_BRICK_WITH_MORTAR_LENGTH / 12) *
                        (EFFECTIVE_BRICK_WITH_MORTAR_HEIGHT / 12);

  BricksRequired := (FResult.NetWallArea / EffectiveBrickArea) * GetThicknessMultiplier;

  { Add wastage }
  BricksRequired := BricksRequired * (1 + FWastagePercentage / 100);

  FResult.BricksRequired := Trunc(BricksRequired);
end;

procedure TConstructionCalculator.CalculateCementQuantity;
var
  WallThicknessInches: Double;
  MortarVolume: Double;
  CementVolume: Double;
begin
  { Calculate wall volume }
  WallThicknessInches := GetWallThicknessInInches;

  { Wall volume in cubic feet }
  FResult.WallThickness := WallThicknessInInches / FEET_TO_INCHES;
  FResult.WallVolume := FResult.TotalWallLength * FRoom.Height * FResult.WallThickness;

  { Mortar volume (approximately 20% of wall volume) }
  MortarVolume := FResult.WallVolume * 0.2;

  { Cement required: 1:4 ratio, cement bags per cubic foot }
  CementVolume := MortarVolume * CEMENT_MORTAR_RATIO / (CEMENT_MORTAR_RATIO + SAND_MORTAR_RATIO);
  FResult.CementBagsRequired := CementVolume * CEMENT_BAGS_PER_CUBIC_FT;

  { Add wastage }
  FResult.CementBagsRequired := FResult.CementBagsRequired * (1 + FWastagePercentage / 100);
end;

procedure TConstructionCalculator.CalculateSandQuantity;
var
  MortarVolume: Double;
begin
  { Mortar volume (approximately 20% of wall volume) }
  MortarVolume := FResult.WallVolume * 0.2;

  { Sand required: 1:4 ratio }
  FResult.SandRequired := MortarVolume * SAND_MORTAR_RATIO / (CEMENT_MORTAR_RATIO + SAND_MORTAR_RATIO);

  { Add wastage }
  FResult.SandRequired := FResult.SandRequired * (1 + FWastagePercentage / 100);
end;

procedure TConstructionCalculator.CalculatePlasterQuantity;
var
  PlasterThickness: Double;
  PlasterVolumePerSqFt: Double;
begin
  { Plaster area = Gross wall area }
  FResult.PlasterArea := FResult.GrossPaintArea;

  { Plaster thickness in feet }
  PlasterThickness := PLASTER_THICKNESS_INCHES / FEET_TO_INCHES;

  { Plaster material required = Area * Thickness }
  PlasterVolumePerSqFt := FResult.PlasterArea * PlasterThickness;
  FResult.PlasterMaterialRequired := PlasterVolumePerSqFt;

  { Add wastage }
  FResult.PlasterMaterialRequired := FResult.PlasterMaterialRequired * (1 + FWastagePercentage / 100);
end;

procedure TConstructionCalculator.CalculateEstimate;
begin
  { Perform all calculations in sequence }
  CalculateBrickQuantity;
  CalculateCementQuantity;
  CalculateSandQuantity;
  CalculatePlasterQuantity;

  { Store wastage percentage }
  FResult.Wastage := FWastagePercentage;

  { Calculate cost breakdown }
  FCostBreakdown.BrickCost := FResult.BricksRequired * FCostData.BrickRate;
  FCostBreakdown.CementCost := FResult.CementBagsRequired * FCostData.CementRate;
  FCostBreakdown.SandCost := FResult.SandRequired * FCostData.SandRate;
  FCostBreakdown.PlasterCost := FResult.PlasterMaterialRequired * FCostData.PlasterRate;
  FCostBreakdown.LaborCost := FResult.GrossPaintArea * FCostData.LaborRate;

  FCostBreakdown.TotalMaterialCost := FCostBreakdown.BrickCost +
                                      FCostBreakdown.CementCost +
                                      FCostBreakdown.SandCost +
                                      FCostBreakdown.PlasterCost;

  FCostBreakdown.GrandTotal := FCostBreakdown.TotalMaterialCost + FCostBreakdown.LaborCost;
end;

function TConstructionCalculator.GetCalculationResult: TCalculationResult;
begin
  Result := FResult;
end;

function TConstructionCalculator.GetCostBreakdown: TCostBreakdown;
begin
  Result := FCostBreakdown;
end;

function TConstructionCalculator.GetTotalWallLengthDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.2f meters', [FResult.TotalWallLength / FEET_TO_METERS])
  else
    Result := Format('%.2f feet', [FResult.TotalWallLength]);
end;

function TConstructionCalculator.GetWallThicknessDisplay: string;
begin
  case FWallThickness of
    wtSingleBrick:
      if FUnit = muMetric then
        Result := '115 mm (4.5 inch single brick)'
      else
        Result := '4.5 inch (single brick)';
    wtDoubleBrick:
      if FUnit = muMetric then
        Result := '230 mm (9 inch double brick)'
      else
        Result := '9 inch (double brick)';
  else
    Result := 'Unknown';
  end;
end;

function TConstructionCalculator.GetWallVolumeDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.4f cubic meters', [FResult.WallVolume * CUBIC_FEET_TO_CUBIC_METERS])
  else
    Result := Format('%.4f cubic feet', [FResult.WallVolume]);
end;

function TConstructionCalculator.GetBricksRequiredDisplay: string;
begin
  Result := Format('%d bricks', [FResult.BricksRequired]);
end;

function TConstructionCalculator.GetCementRequiredDisplay: string;
begin
  Result := Format('%.2f bags (50kg)', [FResult.CementBagsRequired]);
end;

function TConstructionCalculator.GetSandRequiredDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.4f cubic meters', [FResult.SandRequired * CUBIC_FEET_TO_CUBIC_METERS])
  else
    Result := Format('%.4f cubic feet', [FResult.SandRequired]);
end;

function TConstructionCalculator.GetPlasterAreaDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.2f square meters', [FResult.PlasterArea / (3.28 * 3.28)])
  else
    Result := Format('%.2f square feet', [FResult.PlasterArea]);
end;

function TConstructionCalculator.GetPlasterMaterialDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.4f cubic meters', [FResult.PlasterMaterialRequired * CUBIC_FEET_TO_CUBIC_METERS])
  else
    Result := Format('%.4f cubic feet', [FResult.PlasterMaterialRequired]);
end;

function TConstructionCalculator.GetNetWallAreaDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.2f square meters', [FResult.NetWallArea / (3.28 * 3.28)])
  else
    Result := Format('%.2f square feet', [FResult.NetWallArea]);
end;

function TConstructionCalculator.GetGrossPaintAreaDisplay: string;
begin
  if FUnit = muMetric then
    Result := Format('%.2f square meters', [FResult.GrossPaintArea / (3.28 * 3.28)])
  else
    Result := Format('%.2f square feet', [FResult.GrossPaintArea]);
end;

function TConstructionCalculator.GetCostBreakdownHTML: string;
begin
  Result := '<html><body><h2>Cost Breakdown</h2><table border="1">' + LineEnding +
    '<tr><th>Item</th><th>Quantity</th><th>Rate</th><th>Amount</th></tr>' + LineEnding +
    Format('<tr><td>Bricks</td><td>%d</td><td>₹%.2f</td><td>₹%.2f</td></tr>',
      [FResult.BricksRequired, FCostData.BrickRate, FCostBreakdown.BrickCost]) + LineEnding +
    Format('<tr><td>Cement Bags</td><td>%.2f</td><td>₹%.2f</td><td>₹%.2f</td></tr>',
      [FResult.CementBagsRequired, FCostData.CementRate, FCostBreakdown.CementCost]) + LineEnding +
    Format('<tr><td>Sand</td><td>%.4f</td><td>₹%.2f</td><td>₹%.2f</td></tr>',
      [FResult.SandRequired, FCostData.SandRate, FCostBreakdown.SandCost]) + LineEnding +
    Format('<tr><td>Plaster Material</td><td>%.4f</td><td>₹%.2f</td><td>₹%.2f</td></tr>',
      [FResult.PlasterMaterialRequired, FCostData.PlasterRate, FCostBreakdown.PlasterCost]) + LineEnding +
    '<tr><td colspan="3"><strong>Total Material Cost</strong></td><td><strong>₹%.2f</strong></td></tr>' + LineEnding +
    Format('<tr><td>Labor (%.2f sq ft/m)</td><td>%.2f</td><td>₹%.2f</td><td>₹%.2f</td></tr>',
      [FResult.GrossPaintArea, FResult.GrossPaintArea, FCostData.LaborRate, FCostBreakdown.LaborCost]) + LineEnding +
    Format('<tr><td colspan="3"><strong>GRAND TOTAL</strong></td><td><strong>₹%.2f</strong></td></tr>',
      [FCostBreakdown.GrandTotal]) + LineEnding +
    '</table></body></html>';
end;

function TConstructionCalculator.GetFormulaReference: string;
begin
  Result := 'FORMULAS USED:' + LineEnding + LineEnding +
    '1. Total Wall Length (Perimeter):' + LineEnding +
    '   = 2 × (Length + Width)' + LineEnding + LineEnding +

    '2. Gross Wall Area:' + LineEnding +
    '   = Perimeter × Height' + LineEnding + LineEnding +

    '3. Net Wall Area (after doors/windows):' + LineEnding +
    '   = Gross Area - (Door Area + Window Area)' + LineEnding + LineEnding +

    '4. Wall Volume:' + LineEnding +
    '   = Total Wall Length × Height × Thickness' + LineEnding + LineEnding +

    '5. Brick Quantity:' + LineEnding +
    '   = (Net Wall Area / Brick Area with Mortar) × Thickness Multiplier' + LineEnding +
    '   Standard Indian Brick: 9" × 4.5" × 3" (230×115×75 mm)' + LineEnding +
    '   With 0.375" mortar joint: ~10 bricks per sq ft' + LineEnding +
    '   Add 5% wastage' + LineEnding + LineEnding +

    '6. Cement Mortar (1:4 ratio):' + LineEnding +
    '   Mortar Volume = Wall Volume × 20%' + LineEnding +
    '   Cement Required = Mortar Volume × 1/5 × 0.35 bags/cubic ft' + LineEnding + LineEnding +

    '7. Sand Required (1:4 ratio):' + LineEnding +
    '   Sand = Mortar Volume × 4/5' + LineEnding + LineEnding +

    '8. Plaster Area:' + LineEnding +
    '   = Gross Wall Area (including doors/windows)' + LineEnding +
    '   Thickness: 3/4 inch standard' + LineEnding +
    '   Volume = Area × Thickness' + LineEnding + LineEnding +

    '9. Cost Calculation:' + LineEnding +
    '   Material Cost = (Bricks × Rate) + (Cement × Rate) + (Sand × Rate) + (Plaster × Rate)' + LineEnding +
    '   Labor Cost = Gross Wall Area × Labor Rate' + LineEnding +
    '   Grand Total = Material Cost + Labor Cost';
end;

function TConstructionCalculator.GetAssumptionsText: string;
begin
  Result := 'ASSUMPTIONS & NOTES:' + LineEnding + LineEnding +
    '• Standard Indian brick dimensions: 9" × 4.5" × 3" (230 × 115 × 75 mm)' + LineEnding +
    '• Mortar joint thickness: 3/8 inch (standard practice in India)' + LineEnding +
    '• Brick density: ~10 bricks per square foot (with mortar)' + LineEnding +
    '• Mortar composition: 1:4 (Cement:Sand ratio)' + LineEnding +
    '• Mortar volume: 20% of total wall volume' + LineEnding +
    '• Cement bag weight: 50 kg (standard in India)' + LineEnding +
    '• Plaster thickness: 3/4 inch (standard internal finish)' + LineEnding +
    '• Plaster composition: 1:6 (Cement:Sand ratio assumed)' + LineEnding +
    '• Default wastage: 5% (can be adjusted)' + LineEnding +
    '• Single brick wall: 4.5 inch thickness' + LineEnding +
    '• Double brick wall: 9 inch thickness (2x material requirement)' + LineEnding +
    '• Labor cost: Optional, calculated per square foot/meter of painted area' + LineEnding + LineEnding +
    'NOTE: This is an estimate for preliminary budgeting only.' + LineEnding +
    'Actual requirements may vary based on soil conditions, structural design, and local building codes.';
end;

end.
