# Construction Material Cost Estimator - Web Version

A browser-based construction material cost estimator integrated into your editor project.

## 🌐 Access

**URL**: `http://localhost:3002/construction-estimator`

Once the dev server is running, open this URL in your browser.

## 📂 Files Created

### Source Code
- **`/src/lib/constructionEstimator.ts`** - Core calculation logic
  - `calculateEstimate()` - Main calculation function
  - `formatCurrency()`, `formatNumber()` - Display formatting
  - `getCSVData()` - CSV export
  - All TypeScript types and interfaces

- **`/app/construction-estimator/page.tsx`** - React component
  - Complete UI with tabs and inputs
  - Room dimensions (length, width, height)
  - Door and window specifications
  - Material cost inputs
  - Real-time calculations
  - CSV export functionality

- **`/src/components/construction-estimator-nav.tsx`** - Navigation bar
  - Back button to editor
  - Page title

## ✨ Features

### Input Sections
- ✅ Room dimensions (feet)
- ✅ Door specifications (count, width, height)
- ✅ Window specifications (count, width, height)
- ✅ Wall thickness selection (single/double brick)
- ✅ Wastage percentage (default 5%)
- ✅ Material cost rates (₹)

### Calculations
- ✅ Total wall length (perimeter)
- ✅ Gross and net wall areas
- ✅ Brick quantity with Indian standards
- ✅ Cement bag requirements
- ✅ Sand volume requirements
- ✅ Plaster area and material
- ✅ Complete cost breakdown
- ✅ Grand total estimation

### UI/UX
- ✅ Clean, modern dark theme
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time result display
- ✅ Sticky results panel
- ✅ Clear and Calculate buttons
- ✅ CSV export functionality
- ✅ All calculations use Indian construction standards

## 🚀 How to Use

### Step 1: Start Dev Server
```bash
npm run dev
```

### Step 2: Navigate to Tool
Open browser to: `http://localhost:3002/construction-estimator`

### Step 3: Enter Room Dimensions
1. Length: 20 feet (or your room length)
2. Width: 15 feet (or your room width)
3. Height: 10 feet (or your room height)

### Step 4: Specify Doors & Windows
1. Number of doors: 1
2. Door width: 3 feet, height: 7 feet
3. Number of windows: 2
4. Window width: 4 feet, height: 3 feet

### Step 5: Select Wall Type
- Choose between:
  - Single Brick (4.5 inch) - for partition walls
  - Double Brick (9 inch) - for load-bearing walls

### Step 6: Enter Material Costs (Optional)
Use default rates or enter local rates:
- Brick rate: ₹ per piece
- Cement rate: ₹ per 50kg bag
- Sand rate: ₹ per cubic foot
- Plaster rate: ₹ per cubic foot
- Labor rate: ₹ per square foot (optional)

### Step 7: Click Calculate
Instant results with:
- Material quantities (bricks, cement, sand, plaster)
- Cost breakdown by material
- Labor cost
- **Grand Total**

### Step 8: Export (Optional)
Click "Export CSV" to download results as spreadsheet

## 📊 Sample Results

For a 20×15 ft room with double brick walls:

```
Materials Required:
- Bricks: ~6,800
- Cement: ~200 bags
- Sand: ~150 cubic feet
- Plaster Area: 700 sq ft

Estimated Cost (sample rates):
- Bricks: ₹68,000
- Cement: ₹90,225
- Sand: ₹15,045
- Plaster: ₹6,795
- Labor: ₹35,000

GRAND TOTAL: ₹215,065
```

## 🔧 Technical Stack

- **Framework**: Next.js 13+ (React)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Pattern**: Client-side component
- **State Management**: React useState
- **Calculation Logic**: Pure TypeScript utilities

## 📝 Indian Construction Standards

All calculations follow standard Indian construction practices:

- **Brick Dimensions**: 9" × 4.5" × 3" (230 × 115 × 75 mm)
- **Mortar Ratio**: 1:4 (Cement:Sand)
- **Plaster Thickness**: 3/4 inch (standard internal finish)
- **Wastage**: 5% default (for breakage and spillage)
- **Bricks per Square Foot**: ~10 (with mortar joints)
- **Cement Bags**: 50kg standard bags in India

## 🎯 Typical Use Cases

### For Architects & Engineers
- Quick preliminary estimates
- Design phase cost analysis
- Material quantity planning
- Wall type comparison

### For Contractors & Builders
- Bid preparation
- Material procurement
- Project budgeting
- Cost tracking

### For Homeowners
- Budget planning
- Renovation planning
- Material estimation
- Cost comparison

## ⚠️ Important Notes

### What This Is
✅ Preliminary budgeting tool  
✅ Quick estimation for planning  
✅ Educational reference  
✅ For internal use  

### What This Is NOT
❌ Structural design tool  
❌ Load calculation  
❌ Official estimate  
❌ Engineering specification  

**Always consult with qualified civil engineers for actual construction projects.**

## 🔄 Integration with Editor

The construction estimator is seamlessly integrated into your editor:

- **Navigation**: Back button to return to main editor
- **Same Theme**: Uses editor's dark theme
- **Responsive**: Works on all screen sizes
- **Standalone**: Can be used independently

## 📦 File Structure

```
apps/editor/
├── app/
│   ├── construction-estimator/
│   │   └── page.tsx              ← Main estimator page
│   └── layout.tsx
├── src/
│   ├── components/
│   │   └── construction-estimator-nav.tsx  ← Navigation
│   └── lib/
│       └── constructionEstimator.ts        ← Calculation logic
```

## 🎨 UI Components

### Main Layout
- Header with navigation
- Left panel (3 columns wide) - Inputs
- Right panel (1 column wide) - Sticky results

### Input Areas
- Room Dimensions (3 inputs)
- Doors (3 inputs)
- Windows (3 inputs)
- Wall Settings (radio + slider)
- Material Costs (5 inputs)

### Results
- Material quantities
- Cost breakdown
- Grand total (emphasized)
- Detailed itemization

## 💾 Data Persistence

⚠️ **Note**: Currently, data is not saved when page refreshes. To save your work:
- Use "Export CSV" button
- Save the CSV file for later reference

## 🚀 Future Enhancements

Potential additions:
- [ ] Save estimates to local storage
- [ ] Load previous estimates
- [ ] PDF export with formatted report
- [ ] Multi-room support
- [ ] Regional rate database
- [ ] Advanced material types
- [ ] Cloud synchronization

## 🆘 Troubleshooting

### "Cannot find module" Error
- Clear `.next` folder: `rm -rf .next`
- Reinstall: `npm install`
- Rebuild: `npm run build`

### Page won't load
- Check dev server is running: `npm run dev`
- Verify URL: `http://localhost:3002/construction-estimator`
- Check browser console for errors

### Calculations seem wrong
- Verify all input values are positive
- Check decimal places for rates
- Review Indian standards section above

### CSV Export not working
- Check browser allows downloads
- Verify sufficient disk space
- Try different browser

## 📞 Support

For issues or questions:
1. Check this documentation
2. Review calculation formulas in constructionEstimator.ts
3. Inspect browser developer tools (F12)
4. Verify inputs are reasonable values

## 📝 Version Info

- **Version**: 1.0
- **Created**: 2024
- **Status**: Production Ready
- **Platform**: Web (React/Next.js)
- **Browser Support**: All modern browsers (Chrome, Firefox, Safari, Edge)

## 🎉 Quick Access

**Direct URL**:  
`http://localhost:3002/construction-estimator`

**From Editor**:  
Click "Construction Estimator" link (if added to navbar)

---

**Happy Estimating! 🏗️**

For full documentation, see the original Lazarus desktop version documentation in `/apps/construction-estimator/` directory.
