# Construction Estimator - Quick Start Guide

## Installation (5 minutes)

### Windows
1. Download and install Lazarus from https://www.lazarus-ide.org/
2. Open Lazarus IDE
3. Click File → Open Project
4. Navigate to `construction-estimator/src/ConstructionEstimator.lpr`
5. Press F9 to compile and run

### Linux
```bash
sudo apt-get install fpc lazarus
cd construction-estimator/src
lazbuild ConstructionEstimator.lpr
./ConstructionEstimator
```

## First Calculation (10 minutes)

### Scenario: Estimate a 20x15 ft room with double brick walls

#### Step 1: Room Dimensions Tab
1. **Length**: 20 feet
2. **Width**: 15 feet
3. **Height**: 10 feet (ceiling height)
4. **Number of Doors**: 1 door
   - Door Width: 3 feet
   - Door Height: 7 feet
5. **Number of Windows**: 2 windows
   - Window Width: 4 feet each
   - Window Height: 3 feet each
6. **Wall Type**: Select "Double Brick Wall (9 inch)"
7. **Wastage**: 5% (default)

#### Step 2: Material Costs Tab
Enter your local material rates (sample values provided):
- **Brick Rate**: ₹10 per brick
- **Cement Rate**: ₹450 per 50kg bag
- **Sand Rate**: ₹100 per cubic foot
- **Plaster Rate**: ₹150 per cubic foot
- **Labor Rate**: ₹50 per sq ft (optional)

#### Step 3: Calculate
1. Click "Calculate" button
2. Results appear automatically in "Results & Summary" tab
3. View the cost breakdown

### Expected Result
For a 20×15×10 ft double brick room:
- Total wall length: 70 feet
- Net wall area: ~680 sq ft (after deducting doors/windows)
- Approximately:
  - 6,800 bricks
  - 200 cement bags
  - 150 cubic feet of sand
  - Estimated cost: ₹100,000-150,000 (depending on rates)

## Understanding the Results

### Key Calculations Shown
- **Total Wall Length**: Perimeter of all walls
- **Wall Volume**: Total cubic footage of wall
- **Brick Quantity**: Number of bricks needed (includes wastage)
- **Cement Required**: 50kg bags of cement
- **Sand Required**: Cubic feet or meters of sand
- **Plaster Area**: Area that will be plastered
- **Cost Breakdown**: Itemized material costs + labor

## Common Tasks

### Export Results as CSV
1. After calculating, click "Export CSV" button
2. Choose location and filename
3. Open in Excel for further analysis

### Print Estimate
1. After calculating, click "Print" button
2. Select your printer
3. Review and print

### View Calculation Formulas
1. Go to Help menu
2. Click "Formulas & Assumptions"
3. See all formulas and standard Indian construction practices

### Change Units
1. Select "Metric (Meters)" from Units dropdown at top
2. Click Calculate again
3. Results automatically display in metric

## Tips & Best Practices

### Accurate Estimates
- ✓ Measure room dimensions carefully
- ✓ Include all doors and windows
- ✓ Use current local material rates
- ✓ Adjust wastage if needed (5% default is reasonable)

### Cost Accuracy
- Brick rates vary by quality (common: ₹5-15 per brick)
- Cement rates: ₹400-500 per 50kg bag
- Sand rates: ₹80-150 per cubic foot
- Labor: ₹30-100 per sq ft (varies by region)

### Material Planning
- Add 10% extra for material breakage during construction
- Consider seasonal price variations
- Request quotes from multiple suppliers
- Factor in transportation costs

## Common Questions

### Q: What's the difference between single and double brick walls?
**A**: 
- **Single (4.5")**:  Cheaper, used for partitions, apartments
- **Double (9")**:    Stronger, used for load-bearing, exterior walls
- Double requires ~2x materials but better durability

### Q: Why do results differ from my actual experience?
**A**: 
- Local practices vary by region
- Brick sizes may differ
- Mortar ratios vary
- Labor efficiency differs
- These are estimates for planning only

### Q: Can I modify the wastage percentage?
**A**: Yes! In the Room Dimensions tab, adjust "Wastage Percentage" (default 5%)

### Q: Is this suitable for official estimates?
**A**: This is a preliminary budgeting tool. Always have a professional surveyor create official estimates.

### Q: How do I get more detailed reports?
**A**: 
- Export as CSV for spreadsheet analysis
- Use Print to save as PDF (print to PDF)
- Copy results directly from Results tab

## Material Cost Examples (2024 India Rates)

### Delhi/NCR
```
Brick:        ₹10-12 per piece
Cement:       ₹450-500 per bag
Sand:         ₹100-150 per cu ft
Labor:        ₹50-80 per sq ft
```

### Mumbai
```
Brick:        ₹12-15 per piece
Cement:       ₹500-550 per bag
Sand:         ₹150-200 per cu ft
Labor:        ₹80-120 per sq ft
```

### Bangalore
```
Brick:        ₹8-10 per piece
Cement:       ₹400-450 per bag
Sand:         ₹80-120 per cu ft
Labor:        ₹40-60 per sq ft
```

*Note: These are approximate 2024 rates and vary by location and quality*

## Troubleshooting

### "Invalid input" message
- Check that all values are positive numbers
- Ensure door/window dimensions are less than room dimensions
- Fill in all required fields

### Incorrect calculations?
- Verify room dimensions in feet (not inches)
- Check that door/window counts match dimension entries
- Ensure you selected correct wall thickness

### Export not working?
- Check folder permissions
- Try a different location
- Ensure disk space is available

## Next Steps

1. **Save calculations**: Use Export CSV for record keeping
2. **Compare options**: Try different wall thicknesses
3. **Get quotes**: Use estimates to request supplier quotes
4. **Plan procurement**: Schedule material delivery
5. **Track actual costs**: Compare with real expenses

## Contact & Support

For detailed information:
- See README.md in the application folder
- Review "Formulas & Assumptions" in the Help menu
- Consult with local construction experts

---

**Happy Estimating!** 🏗️

For professional estimates, always consult with qualified civil engineers and follow local building codes.
