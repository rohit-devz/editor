unit MainForm;

{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils, Forms, Controls, Graphics, Dialogs, StdCtrls, Spin,
  ComCtrls, ExtCtrls, Buttons, Menus, LCLType,
  ConstructionCalculator;

type

  { TMainForm }

  TMainForm = class(TForm)
    MainPanel: TPanel;
    HeaderPanel: TPanel;
    TitleLabel: TLabel;
    UnitComboBox: TComboBox;
    UnitLabel: TLabel;
    InputNotebook: TPageControl;
    RoomDimensionsTab: TTabSheet;
    CostsTab: TTabSheet;
    ResultsTab: TTabSheet;

    { Room Dimensions Controls }
    LengthLabel: TLabel;
    LengthSpinEdit: TFloatSpinEdit;
    WidthLabel: TLabel;
    WidthSpinEdit: TFloatSpinEdit;
    HeightLabel: TLabel;
    HeightSpinEdit: TFloatSpinEdit;

    { Door Controls }
    DoorsGroupBox: TGroupBox;
    NumDoorsLabel: TLabel;
    NumDoorsSpinEdit: TSpinEdit;
    DoorLengthLabel: TLabel;
    DoorLengthSpinEdit: TFloatSpinEdit;
    DoorHeightLabel: TLabel;
    DoorHeightSpinEdit: TFloatSpinEdit;

    { Window Controls }
    WindowsGroupBox: TGroupBox;
    NumWindowsLabel: TLabel;
    NumWindowsSpinEdit: TSpinEdit;
    WindowLengthLabel: TLabel;
    WindowLengthSpinEdit: TFloatSpinEdit;
    WindowHeightLabel: TLabel;
    WindowHeightSpinEdit: TFloatSpinEdit;

    { Wall Thickness Selection }
    WallThicknessGroupBox: TGroupBox;
    SingleBrickRadio: TRadioButton;
    DoubleBrickRadio: TRadioButton;
    WastageLabel: TLabel;
    WastageSpinEdit: TFloatSpinEdit;

    { Cost Inputs }
    BrickRateLabel: TLabel;
    BrickRateSpinEdit: TFloatSpinEdit;
    CementRateLabel: TLabel;
    CementRateSpinEdit: TFloatSpinEdit;
    SandRateLabel: TLabel;
    SandRateSpinEdit: TFloatSpinEdit;
    PlasterRateLabel: TLabel;
    PlasterRateSpinEdit: TFloatSpinEdit;
    LaborRateLabel: TLabel;
    LaborRateSpinEdit: TFloatSpinEdit;

    { Results Display }
    ResultsMemo: TMemo;
    ResultsScrollBox: TScrollBox;
    ResultsPanel: TPanel;

    { Button Panel }
    ButtonPanel: TPanel;
    CalculateButton: TButton;
    ClearButton: TButton;
    PrintButton: TButton;
    ExportButton: TButton;
    ExitButton: TButton;

    { Status Bar }
    StatusBar: TStatusBar;

    { Main Menu }
    MainMenu1: TMainMenu;
    FileMenu: TMenuItem;
    FileExitMenuItem: TMenuItem;
    HelpMenu: TMenuItem;
    HelpAboutMenuItem: TMenuItem;
    EditMenu: TMenuItem;
    EditClearMenuItem: TMenuItem;
    ExportCSVMenuItem: TMenuItem;
    ViewMenu: TMenuItem;
    ViewFormulasMenuItem: TMenuItem;

    procedure FormCreate(Sender: TObject);
    procedure FormDestroy(Sender: TObject);
    procedure CalculateButtonClick(Sender: TObject);
    procedure ClearButtonClick(Sender: TObject);
    procedure PrintButtonClick(Sender: TObject);
    procedure ExportButtonClick(Sender: TObject);
    procedure ExitButtonClick(Sender: TObject);
    procedure UnitComboBoxChange(Sender: TObject);
    procedure FileExitMenuItemClick(Sender: TObject);
    procedure HelpAboutMenuItemClick(Sender: TObject);
    procedure EditClearMenuItemClick(Sender: TObject);
    procedure ExportCSVMenuItemClick(Sender: TObject);
    procedure ViewFormulasMenuItemClick(Sender: TObject);

  private
    FCalculator: TConstructionCalculator;
    procedure UpdateUnitLabels;
    procedure DisplayResults;
    procedure UpdateResultsPanel;
    function ValidateInputs: Boolean;
    procedure SaveAsCSV;
    procedure ShowFormulas;
    procedure ShowAbout;
  public

  end;

var
  MainForm: TMainForm;

implementation

uses
  Printers, DateUtils, StrUtils;

{$R *.lfm}

procedure TMainForm.FormCreate(Sender: TObject);
begin
  FCalculator := TConstructionCalculator.Create;

  { Initialize controls }
  UnitComboBox.Items.Clear;
  UnitComboBox.Items.Add('Feet & Inches');
  UnitComboBox.Items.Add('Metric (Meters)');
  UnitComboBox.ItemIndex := 0;

  { Set default values }
  LengthSpinEdit.Value := 20;
  WidthSpinEdit.Value := 15;
  HeightSpinEdit.Value := 10;
  NumDoorsSpinEdit.Value := 1;
  DoorLengthSpinEdit.Value := 3;
  DoorHeightSpinEdit.Value := 7;
  NumWindowsSpinEdit.Value := 2;
  WindowLengthSpinEdit.Value := 4;
  WindowHeightSpinEdit.Value := 3;
  WastageSpinEdit.Value := 5;

  { Default costs (Indian rates) }
  BrickRateSpinEdit.Value := 10; { ₹ per brick }
  CementRateSpinEdit.Value := 450; { ₹ per bag }
  SandRateSpinEdit.Value := 100; { ₹ per cubic foot }
  PlasterRateSpinEdit.Value := 150; { ₹ per cubic foot }
  LaborRateSpinEdit.Value := 50; { ₹ per square foot }

  SingleBrickRadio.Checked := True;
  UpdateUnitLabels;
  StatusBar.SimpleText := 'Ready to calculate estimates';
end;

procedure TMainForm.FormDestroy(Sender: TObject);
begin
  FCalculator.Free;
end;

procedure TMainForm.UpdateUnitLabels;
var
  UnitText: string;
begin
  if UnitComboBox.ItemIndex = 0 then
    UnitText := ' (feet)'
  else
    UnitText := ' (meters)';

  LengthLabel.Caption := 'Length' + UnitText;
  WidthLabel.Caption := 'Width' + UnitText;
  HeightLabel.Caption := 'Height' + UnitText;
  DoorLengthLabel.Caption := 'Door Width' + UnitText;
  DoorHeightLabel.Caption := 'Door Height' + UnitText;
  WindowLengthLabel.Caption := 'Window Width' + UnitText;
  WindowHeightLabel.Caption := 'Window Height' + UnitText;

  if UnitComboBox.ItemIndex = 0 then
  begin
    SandRateLabel.Caption := 'Sand Rate (₹ per cubic ft)';
    PlasterRateLabel.Caption := 'Plaster Rate (₹ per cubic ft)';
  end
  else
  begin
    SandRateLabel.Caption := 'Sand Rate (₹ per cubic m)';
    PlasterRateLabel.Caption := 'Plaster Rate (₹ per cubic m)';
  end;
end;

function TMainForm.ValidateInputs: Boolean;
begin
  Result := True;

  if LengthSpinEdit.Value <= 0 then
  begin
    ShowMessage('Please enter a valid room length');
    Result := False;
    Exit;
  end;

  if WidthSpinEdit.Value <= 0 then
  begin
    ShowMessage('Please enter a valid room width');
    Result := False;
    Exit;
  end;

  if HeightSpinEdit.Value <= 0 then
  begin
    ShowMessage('Please enter a valid room height');
    Result := False;
    Exit;
  end;

  if (NumDoorsSpinEdit.Value > 0) and
     ((DoorLengthSpinEdit.Value <= 0) or (DoorHeightSpinEdit.Value <= 0)) then
  begin
    ShowMessage('Please enter valid door dimensions');
    Result := False;
    Exit;
  end;

  if (NumWindowsSpinEdit.Value > 0) and
     ((WindowLengthSpinEdit.Value <= 0) or (WindowHeightSpinEdit.Value <= 0)) then
  begin
    ShowMessage('Please enter valid window dimensions');
    Result := False;
    Exit;
  end;
end;

procedure TMainForm.CalculateButtonClick(Sender: TObject);
var
  Room: TRoomDimensions;
  Cost: TCostData;
  Thickness: TWallThickness;
  Unit_: TMeasurementUnit;
begin
  if not ValidateInputs then
    Exit;

  { Prepare room data }
  Room.Length := LengthSpinEdit.Value;
  Room.Width := WidthSpinEdit.Value;
  Room.Height := HeightSpinEdit.Value;
  Room.NumDoors := NumDoorsSpinEdit.Value;
  Room.DoorLength := DoorLengthSpinEdit.Value;
  Room.DoorHeight := DoorHeightSpinEdit.Value;
  Room.NumWindows := NumWindowsSpinEdit.Value;
  Room.WindowLength := WindowLengthSpinEdit.Value;
  Room.WindowHeight := WindowHeightSpinEdit.Value;

  { Prepare cost data }
  Cost.BrickRate := BrickRateSpinEdit.Value;
  Cost.CementRate := CementRateSpinEdit.Value;
  Cost.SandRate := SandRateSpinEdit.Value;
  Cost.PlasterRate := PlasterRateSpinEdit.Value;
  Cost.LaborRate := LaborRateSpinEdit.Value;

  { Set wall thickness }
  if SingleBrickRadio.Checked then
    Thickness := wtSingleBrick
  else
    Thickness := wtDoubleBrick;

  { Set unit }
  if UnitComboBox.ItemIndex = 0 then
    Unit_ := muFeetInches
  else
    Unit_ := muMetric;

  { Configure calculator }
  FCalculator.SetMeasurementUnit(Unit_);
  FCalculator.SetRoomDimensions(Room);
  FCalculator.SetWallThickness(Thickness);
  FCalculator.SetWastagePercentage(WastageSpinEdit.Value);
  FCalculator.SetCostData(Cost);

  { Calculate }
  FCalculator.CalculateEstimate;

  { Display results }
  InputNotebook.ActivePageIndex := 2;
  DisplayResults;
  StatusBar.SimpleText := 'Calculation completed successfully';
end;

procedure TMainForm.DisplayResults;
var
  Result: TCalculationResult;
  CostBreak: TCostBreakdown;
  ResultText: string;
begin
  Result := FCalculator.GetCalculationResult;
  CostBreak := FCalculator.GetCostBreakdown;

  ResultText := '═══════════════════════════════════════════════════════════' + LineEnding +
    'CONSTRUCTION MATERIAL COST ESTIMATE - INDIA' + LineEnding +
    '═══════════════════════════════════════════════════════════' + LineEnding + LineEnding +

    'ROOM DIMENSIONS:' + LineEnding +
    FCalculator.GetTotalWallLengthDisplay + LineEnding +
    FCalculator.GetWallThicknessDisplay + LineEnding +
    FCalculator.GetWallVolumeDisplay + LineEnding + LineEnding +

    'WALL AREA CALCULATIONS:' + LineEnding +
    FCalculator.GetGrossPaintAreaDisplay + ' (Gross)' + LineEnding +
    FCalculator.GetNetWallAreaDisplay + ' (Net - after doors/windows)' + LineEnding + LineEnding +

    'MATERIAL REQUIREMENTS:' + LineEnding +
    FCalculator.GetBricksRequiredDisplay + LineEnding +
    FCalculator.GetCementRequiredDisplay + LineEnding +
    FCalculator.GetSandRequiredDisplay + LineEnding +
    FCalculator.GetPlasterAreaDisplay + ' (Area)' + LineEnding +
    FCalculator.GetPlasterMaterialDisplay + ' (Volume)' + LineEnding +
    'Wastage Factor: ' + Format('%.1f%%', [Result.Wastage]) + LineEnding + LineEnding +

    'COST BREAKDOWN:' + LineEnding +
    '─────────────────────────────────────────────────────────────' + LineEnding +
    Format('Bricks:          %10d × ₹%7.2f = ₹ %12.2f',
      [Result.BricksRequired, BrickRateSpinEdit.Value, CostBreak.BrickCost]) + LineEnding +
    Format('Cement (bags):   %10.2f × ₹%7.2f = ₹ %12.2f',
      [Result.CementBagsRequired, CementRateSpinEdit.Value, CostBreak.CementCost]) + LineEnding +
    Format('Sand:            %10.4f × ₹%7.2f = ₹ %12.2f',
      [Result.SandRequired, SandRateSpinEdit.Value, CostBreak.SandCost]) + LineEnding +
    Format('Plaster Material:%10.4f × ₹%7.2f = ₹ %12.2f',
      [Result.PlasterMaterialRequired, PlasterRateSpinEdit.Value, CostBreak.PlasterCost]) + LineEnding +
    '─────────────────────────────────────────────────────────────' + LineEnding +
    Format('Total Material Cost:                        ₹ %12.2f', [CostBreak.TotalMaterialCost]) + LineEnding + LineEnding +

    Format('Labor (%.2f sq ft × ₹%.2f):           ₹ %12.2f',
      [Result.GrossPaintArea, LaborRateSpinEdit.Value, CostBreak.LaborCost]) + LineEnding +
    '═══════════════════════════════════════════════════════════' + LineEnding +
    Format('GRAND TOTAL ESTIMATED COST:                 ₹ %12.2f', [CostBreak.GrandTotal]) + LineEnding +
    '═══════════════════════════════════════════════════════════' + LineEnding + LineEnding +

    FCalculator.GetAssumptionsText;

  ResultsMemo.Text := ResultText;
  UpdateResultsPanel;
end;

procedure TMainForm.UpdateResultsPanel;
var
  CostBreak: TCostBreakdown;
begin
  CostBreak := FCalculator.GetCostBreakdown;

  ResultsPanel.Caption := Format('Total Estimated Cost: ₹ %.2f', [CostBreak.GrandTotal]);
  ResultsPanel.Color := clMoneyGreen;
  ResultsPanel.Font.Color := clBlack;
  ResultsPanel.Font.Size := 14;
  ResultsPanel.Font.Style := [fsBold];
end;

procedure TMainForm.ClearButtonClick(Sender: TObject);
begin
  { Reset to default values }
  LengthSpinEdit.Value := 20;
  WidthSpinEdit.Value := 15;
  HeightSpinEdit.Value := 10;
  NumDoorsSpinEdit.Value := 1;
  DoorLengthSpinEdit.Value := 3;
  DoorHeightSpinEdit.Value := 7;
  NumWindowsSpinEdit.Value := 2;
  WindowLengthSpinEdit.Value := 4;
  WindowHeightSpinEdit.Value := 3;
  WastageSpinEdit.Value := 5;
  SingleBrickRadio.Checked := True;

  ResultsMemo.Clear;
  ResultsPanel.Caption := 'Ready for calculation';
  ResultsPanel.Color := clBtnFace;
  InputNotebook.ActivePageIndex := 0;
  StatusBar.SimpleText := 'Form cleared. Ready for new estimate.';
end;

procedure TMainForm.PrintButtonClick(Sender: TObject);
begin
  if ResultsMemo.Text = '' then
  begin
    ShowMessage('Please calculate an estimate first');
    Exit;
  end;

  try
    Printer.BeginDoc;
    Printer.Canvas.TextOut(100, 100, ResultsMemo.Text);
    Printer.EndDoc;
    StatusBar.SimpleText := 'Document sent to printer';
  except
    ShowMessage('Error printing document');
  end;
end;

procedure TMainForm.ExportButtonClick(Sender: TObject);
begin
  SaveAsCSV;
end;

procedure TMainForm.ExitButtonClick(Sender: TObject);
begin
  Close;
end;

procedure TMainForm.UnitComboBoxChange(Sender: TObject);
begin
  UpdateUnitLabels;
  StatusBar.SimpleText := 'Unit changed. Please recalculate.';
end;

procedure TMainForm.FileExitMenuItemClick(Sender: TObject);
begin
  Close;
end;

procedure TMainForm.HelpAboutMenuItemClick(Sender: TObject);
begin
  ShowAbout;
end;

procedure TMainForm.EditClearMenuItemClick(Sender: TObject);
begin
  ClearButtonClick(nil);
end;

procedure TMainForm.ExportCSVMenuItemClick(Sender: TObject);
begin
  SaveAsCSV;
end;

procedure TMainForm.ViewFormulasMenuItemClick(Sender: TObject);
begin
  ShowFormulas;
end;

procedure TMainForm.SaveAsCSV;
var
  SaveDialog: TSaveDialog;
  CSVFile: TextFile;
  Result: TCalculationResult;
  CostBreak: TCostBreakdown;
begin
  if ResultsMemo.Text = '' then
  begin
    ShowMessage('Please calculate an estimate first');
    Exit;
  end;

  SaveDialog := TSaveDialog.Create(Self);
  try
    SaveDialog.DefaultExt := 'csv';
    SaveDialog.Filter := 'CSV Files (*.csv)|*.csv|All Files (*.*)|*.*';
    SaveDialog.FileName := 'estimate_' + FormatDateTime('yyyy_mm_dd_hh_mm_ss', Now);

    if SaveDialog.Execute then
    begin
      Result := FCalculator.GetCalculationResult;
      CostBreak := FCalculator.GetCostBreakdown;

      AssignFile(CSVFile, SaveDialog.FileName);
      Rewrite(CSVFile);
      try
        WriteLn(CSVFile, 'Construction Material Cost Estimate - India');
        WriteLn(CSVFile, 'Generated: ' + DateTimeToStr(Now));
        WriteLn(CSVFile, '');
        WriteLn(CSVFile, 'Item,Quantity,Rate,Amount');
        WriteLn(CSVFile, Format('Bricks,%d,%.2f,%.2f',
          [Result.BricksRequired, BrickRateSpinEdit.Value, CostBreak.BrickCost]));
        WriteLn(CSVFile, Format('Cement Bags,%.2f,%.2f,%.2f',
          [Result.CementBagsRequired, CementRateSpinEdit.Value, CostBreak.CementCost]));
        WriteLn(CSVFile, Format('Sand,%.4f,%.2f,%.2f',
          [Result.SandRequired, SandRateSpinEdit.Value, CostBreak.SandCost]));
        WriteLn(CSVFile, Format('Plaster,%.4f,%.2f,%.2f',
          [Result.PlasterMaterialRequired, PlasterRateSpinEdit.Value, CostBreak.PlasterCost]));
        WriteLn(CSVFile, Format('Labor,%.2f,%.2f,%.2f',
          [Result.GrossPaintArea, LaborRateSpinEdit.Value, CostBreak.LaborCost]));
        WriteLn(CSVFile, '');
        WriteLn(CSVFile, Format('Total Material Cost,,,' + Format('%.2f', [CostBreak.TotalMaterialCost])));
        WriteLn(CSVFile, Format('Grand Total,,,' + Format('%.2f', [CostBreak.GrandTotal])));
      finally
        CloseFile(CSVFile);
      end;
      ShowMessage('Estimate exported to: ' + SaveDialog.FileName);
      StatusBar.SimpleText := 'Estimate exported as CSV';
    end;
  finally
    SaveDialog.Free;
  end;
end;

procedure TMainForm.ShowFormulas;
var
  FormulasForm: TForm;
  Memo: TMemo;
begin
  FormulasForm := TForm.Create(Self);
  try
    FormulasForm.Caption := 'Formulas & Assumptions';
    FormulasForm.Width := 800;
    FormulasForm.Height := 600;
    FormulasForm.Position := poScreenCenter;

    Memo := TMemo.Create(FormulasForm);
    Memo.Parent := FormulasForm;
    Memo.Align := alClient;
    Memo.ReadOnly := True;
    Memo.Text := FCalculator.GetFormulaReference + LineEnding + LineEnding +
                 FCalculator.GetAssumptionsText;
    Memo.Font.Name := 'Courier New';
    Memo.Font.Size := 9;

    FormulasForm.ShowModal;
  finally
    FormulasForm.Free;
  end;
end;

procedure TMainForm.ShowAbout;
begin
  ShowMessage('Construction Material Cost Estimator - India' + LineEnding + LineEnding +
    'Version: 1.0' + LineEnding +
    'Platform: Free Pascal / Lazarus' + LineEnding + LineEnding +
    'This application estimates construction material costs for rooms and walls' + LineEnding +
    'based on Indian construction standards and practices.' + LineEnding + LineEnding +
    'Standard Indian Brick: 9" × 4.5" × 3" (230 × 115 × 75 mm)' + LineEnding +
    'Includes support for:' + LineEnding +
    '  • Single and double brick walls' + LineEnding +
    '  • Imperial (Feet/Inches) and Metric units' + LineEnding +
    '  • Door and window deductions' + LineEnding +
    '  • Material cost calculations' + LineEnding +
    '  • CSV export functionality' + LineEnding + LineEnding +
    'Developed for preliminary budgeting purposes only.');
end;

end.
