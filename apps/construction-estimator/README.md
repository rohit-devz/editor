# Construction Material Cost Estimator - India

A desktop application for estimating construction material costs for rooms and walls in India, built with Free Pascal/Lazarus.

## Features

### Core Functionality
- **Room Input**: Length, width, height with support for doors and windows
- **Wall Thickness Options**: 
  - Single brick (4.5 inch / 115 mm) - Partition walls
  - Double brick (9 inch / 230 mm) - Load-bearing walls
- **Automatic Calculations**:
  - Total wall length and area
  - Wall volume
  - Brick quantity with wastage
  - Cement mortar requirements
  - Sand requirements
  - Plaster area and material
  - Complete material cost breakdown

### Material Specifications
- **Standard Indian Brick**: 9" × 4.5" × 3" (230 × 115 × 75 mm)
- **Mortar Composition**: 1:4 (Cement:Sand ratio)
- **Plaster Thickness**: 3/4 inch standard
- **Cement Bags**: 50 kg standard bags
- **Wastage Factor**: Configurable (default 5%)

### Units Support
- Imperial: Feet and Inches
- Metric: Meters and Millimeters

### Additional Features
- Material cost rate inputs (₹ per unit)
- Labor cost estimation
- Cost breakdown display
- Print functionality
- CSV export
- View formulas and assumptions
- Realistic Indian construction standards

## System Requirements

### Minimum Requirements
- Free Pascal 3.2.0 or later
- Lazarus 2.0.0 or later
- 50 MB disk space
- 256 MB RAM
- Windows, Linux, or macOS

### Dependencies
- FPC Standard Library (included with Lazarus)
- LCL (Lazarus Component Library)

## Installation & Compilation

### On Windows

1. **Install Lazarus** (if not already installed)
   - Download from: https://www.lazarus-ide.org/
   - Choose your platform (Windows 32-bit or 64-bit)

2. **Clone or Copy the Project**
   ```
   Copy the entire construction-estimator folder
   ```

3. **Open in Lazarus**
   - Open Lazarus IDE
   - Go to File → Open Project
   - Navigate to: `construction-estimator/src/ConstructionEstimator.lpr`
   - Click Open

4. **Compile**
   - Press F9 or go to Run → Build All
   - The executable will be created in the `src` directory

### On Linux

1. **Install Lazarus and Free Pascal**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install fpc lazarus

   # Fedora/RHEL
   sudo dnf install fpc lazarus
   ```

2. **Open and Compile**
   ```bash
   cd /path/to/construction-estimator/src
   lazbuild ConstructionEstimator.lpr
   ```

   Or use the Lazarus GUI as described above for Windows.

3. **Run**
   ```bash
   ./ConstructionEstimator
   ```

### On macOS

1. **Install Lazarus** (via Homebrew or direct download)
   ```bash
   brew install lazarus
   ```

2. **Open and Compile** as described for Windows

3. **Run**
   ```bash
   ./ConstructionEstimator
   ```

## Usage

### Basic Workflow

1. **Enter Room Dimensions**
   - Go to "Room Dimensions" tab
   - Enter length, width, and height
   - Specify number of doors and windows with their dimensions
   - Select wall thickness (single or double brick)
   - Set wastage percentage if needed (default 5%)

2. **Enter Material Costs**
   - Go to "Material Costs" tab
   - Enter rates per unit:
     - Brick rate (₹ per brick)
     - Cement rate (₹ per 50kg bag)
     - Sand rate (₹ per cubic foot/meter)
     - Plaster material rate (₹ per cubic foot/meter)
     - Labor rate (optional - ₹ per square foot/meter)

3. **Calculate Estimate**
   - Click "Calculate" button
   - Review results in "Results & Summary" tab
   - See detailed cost breakdown with all material quantities

4. **Export or Print**
   - **Print**: Click "Print" button to send to printer
   - **Export**: Click "Export CSV" to save as spreadsheet file
   - **View Formulas**: Go to Help menu to see calculation formulas

### Sample Values (Default)

These are typical rates for demonstration (actual rates may vary by region/year):

```
Brick Rate:     ₹10 per brick
Cement Rate:    ₹450 per 50kg bag
Sand Rate:      ₹100 per cubic foot
Plaster Rate:   ₹150 per cubic foot
Labor Rate:     ₹50 per square foot
```

## Calculation Formulas

### Wall Dimensions
```
Total Wall Length (Perimeter) = 2 × (Length + Width)
Gross Wall Area = Perimeter × Height
Net Wall Area = Gross Area - (Door Area + Window Area)
Wall Volume = Wall Length × Height × Thickness
```

### Brick Calculation
```
Brick Quantity = (Net Wall Area / Effective Brick Area) × Thickness Multiplier
Where:
- Effective Brick Area ≈ 10 bricks per sq ft (with mortar)
- Thickness Multiplier = 1 for single brick, 2 for double brick
- Add wastage percentage (default 5%)
```

### Cement & Sand (Mortar)
```
Mortar Volume = Wall Volume × 20%
Cement (1:4 ratio) = Mortar Volume × 1/5 × 0.35 bags/cubic ft
Sand (1:4 ratio) = Mortar Volume × 4/5
```

### Plaster
```
Plaster Area = Gross Wall Area (including doors/windows)
Plaster Volume = Area × Thickness (3/4 inch standard)
```

### Cost Calculation
```
Material Cost = (Bricks × Rate) + (Cement × Rate) + (Sand × Rate) + (Plaster × Rate)
Labor Cost = Gross Wall Area × Labor Rate
Grand Total = Material Cost + Labor Cost
```

## Project Structure

```
construction-estimator/
├── src/
│   ├── ConstructionEstimator.lpr    (Main project file)
│   ├── ConstructionCalculator.pas   (Calculation logic)
│   ├── MainForm.pas                 (UI and form logic)
│   └── MainForm.lfm                 (Form design file)
├── resources/
│   └── (Icon and other resources)
└── README.md                        (This file)
```

## Code Organization

### ConstructionCalculator.pas
- **TConstructionCalculator**: Main calculation engine
- **TRoomDimensions**: Room specification structure
- **TCalculationResult**: Calculation results structure
- **TCostData**: Cost input structure
- **TCostBreakdown**: Cost breakdown results

Features:
- All calculations follow Indian construction standards
- Supports both imperial and metric units
- Validates inputs and handles edge cases
- Provides display-ready formatted strings

### MainForm.pas & MainForm.lfm
- **TMainForm**: Main application form
- Input controls for all parameters
- Tabbed interface for organization
- Results display and summary
- Export and print functionality
- Menu system for additional features

## Assumptions & Limitations

### Key Assumptions
- Standard Indian brick: 9" × 4.5" × 3" (230 × 115 × 75 mm)
- Single brick wall: 4.5 inches thick
- Double brick wall: 9 inches thick
- Mortar joints: 3/8 inch thickness
- Mortar composition: 1:4 (Cement:Sand)
- Mortar volume: 20% of wall volume
- Plaster thickness: 3/4 inch standard
- Wastage: Configurable (default 5%)

### Limitations
- **Not for structural design**: This is a preliminary estimate only
- **Local variations**: Actual requirements may vary by region, soil conditions, and building codes
- **Labor rates**: Vary significantly by location and skill level
- **Material prices**: Subject to market fluctuations
- **Building regulations**: Not all regions follow identical standards

## Important Notes

1. **Accuracy**: This application is intended for preliminary budgeting only
2. **Professional consultation**: Always consult with a structural engineer for actual construction
3. **Local codes**: Verify compliance with local building regulations and codes
4. **Material specifications**: Confirm brick sizes and mortar ratios with local suppliers
5. **Price verification**: Always update material rates before relying on estimates

## Typical Use Cases

### For Architects & Engineers
- Quick preliminary estimates
- Design phase budgeting
- Client cost discussions
- Comparative analysis of wall types

### For Contractors & Builders
- Material procurement planning
- Bid estimation
- Project budgeting
- Cost analysis

### For Homeowners
- Renovation budgeting
- Construction planning
- Cost comparison for different wall types
- Material requirement estimation

## Troubleshooting

### Compilation Issues

**Issue**: "Unit not found"
```
Solution: Ensure all .pas files are in the src directory
```

**Issue**: "Resource file not found"
```
Solution: The application can run without resource files
```

**Issue**: Form controls not appearing
```
Solution: The .lfm file must be in the same directory as the .pas file
```

### Runtime Issues

**Issue**: "Invalid input" message
```
Solution: All dimensions must be positive numbers. Enter valid values.
```

**Issue**: Export not working
```
Solution: Ensure you have write permissions to the target directory
```

## Development Notes

### Code Style
- Object Pascal / Free Pascal syntax
- Well-commented calculation formulas
- Separation of concerns (calculation vs. UI)
- Type-safe structures for data

### Extending the Application

To add new features:

1. **New materials**: Edit ConstructionCalculator.pas, add calculation methods
2. **New units**: Add unit conversion factors to ConstructionCalculator.pas
3. **UI improvements**: Modify MainForm.pas and MainForm.lfm
4. **Export formats**: Add new export methods in MainForm.pas

## Performance

- Typical calculation time: < 100ms
- Memory usage: ~10-20 MB
- Responsive UI with instant updates
- No external database or internet required

## Future Enhancements

Potential additions:
- [ ] PDF export with formatted report
- [ ] Database for saving previous estimates
- [ ] Multi-language support (Hindi, regional languages)
- [ ] Advanced plaster types (mud plaster, fancy finishes)
- [ ] Paint and finishing material estimates
- [ ] Steel/RCC requirements
- [ ] Cost comparison charts
- [ ] Cloud sync capability

## License

This application is provided as-is for educational and professional use.

## Support

For issues or questions:
1. Check the "Formulas & Assumptions" window in the application
2. Review this README file
3. Verify input values are within reasonable ranges
4. Consult with local construction experts

## Contact

For more information about the editor project:
Visit: `/home/rohit/work/editor/`

---

**Version**: 1.0  
**Platform**: Free Pascal / Lazarus  
**Build Date**: 2024  
**Status**: Production Ready for Preliminary Estimates

---

## Disclaimer

This application provides preliminary estimates for construction material requirements based on standard Indian practices. The estimates should not be used for:
- Structural design decisions
- Load-bearing capacity calculations
- Official government submissions
- Detailed engineering planning

Always consult with qualified professionals before making construction decisions.
