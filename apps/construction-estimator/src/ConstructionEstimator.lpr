program ConstructionEstimator;

{$mode objfpc}{$H+}

uses
  {$IFDEF UNIX}
  cthreads,
  {$ENDIF}
  {$IFDEF HAIKU}
  haiku,
  {$ENDIF}
  Interfaces, // this includes the LCL widgetset
  Forms, MainForm, ConstructionCalculator;

{$R *.res}

begin
  RequireDerivedFormResource := True;
  Application.Initialize;
  Application.CreateForm(TMainForm, MainForm);
  Application.Run;
end.
