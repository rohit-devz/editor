/**
 * Construction Material Cost Estimator - India
 * Utility functions for calculating material requirements and costs
 */

export type MeasurementUnit = 'imperial' | 'metric'
export type WallThickness = 'single' | 'double'

export interface RoomDimensions {
  length: number // feet or meters
  width: number
  height: number
  numDoors: number
  doorLength: number
  doorHeight: number
  numWindows: number
  windowLength: number
  windowHeight: number
}

export interface CostData {
  brickRate: number // per brick
  cementRate: number // per 50kg bag
  sandRate: number // per cubic foot or meter
  plasterRate: number // per cubic foot or meter
  laborRate: number // per square foot or meter
}

export interface CalculationResult {
  totalWallLength: number
  wallThickness: number
  wallVolume: number
  grossWallArea: number
  netWallArea: number
  bricksRequired: number
  cementBagsRequired: number
  sandRequired: number
  plasterArea: number
  plasterMaterialRequired: number
  wastagePercentage: number
}

export interface CostBreakdown {
  brickCost: number
  cementCost: number
  sandCost: number
  plasterCost: number
  laborCost: number
  totalMaterialCost: number
  grandTotal: number
}

// Constants for Indian construction standards
const BRICK_DIMENSIONS = {
  imperial: { length: 9, width: 4.5, height: 3 }, // inches
  metric: { length: 230, width: 115, height: 75 }, // mm
}

const BRICKS_PER_SQ_FT = 10 // Approximate, with mortar joints
const MORTAR_THICKNESS_INCHES = 0.375
const PLASTER_THICKNESS_INCHES = 0.75

const CEMENT_MORTAR_RATIO = 1
const SAND_MORTAR_RATIO = 4
const CEMENT_BAGS_PER_CUBIC_FT = 0.35

const FEET_TO_INCHES = 12
const FEET_TO_METERS = 0.3048
const CUBIC_FEET_TO_CUBIC_METERS = 0.0283168

/**
 * Calculate total material requirements and cost breakdown
 */
export function calculateEstimate(
  room: RoomDimensions,
  costs: CostData,
  wallThickness: WallThickness,
  unit: MeasurementUnit,
  wastagePercentage: number = 5
): { result: CalculationResult; breakdown: CostBreakdown } {
  const result = calculateMaterials(room, wallThickness, wastagePercentage)
  const breakdown = calculateCosts(result, costs, wallThickness)

  return { result, breakdown }
}

/**
 * Calculate material quantities
 */
function calculateMaterials(
  room: RoomDimensions,
  wallThickness: WallThickness,
  wastagePercentage: number
): CalculationResult {
  // Calculate wall dimensions
  const totalWallLength = 2 * (room.length + room.width)
  const grossWallArea = totalWallLength * room.height

  // Calculate door and window area
  const doorWindowArea =
    room.numDoors * room.doorLength * room.doorHeight +
    room.numWindows * room.windowLength * room.windowHeight

  const netWallArea = grossWallArea - doorWindowArea

  // Wall thickness in feet
  const thicknessMultiplier = wallThickness === 'double' ? 2 : 1
  const wallThicknessInInches = (wallThickness === 'double' ? 9 : 4.5)
  const wallThicknessInFeet = wallThicknessInInches / FEET_TO_INCHES
  const wallVolume = totalWallLength * room.height * wallThicknessInFeet

  // Calculate brick quantity
  let bricksRequired = (netWallArea / (1 / BRICKS_PER_SQ_FT)) * thicknessMultiplier
  bricksRequired = bricksRequired * (1 + wastagePercentage / 100)

  // Calculate cement quantity
  const mortarVolume = wallVolume * 0.2 // 20% of wall volume
  const cementVolume = mortarVolume * (CEMENT_MORTAR_RATIO / (CEMENT_MORTAR_RATIO + SAND_MORTAR_RATIO))
  let cementBagsRequired = cementVolume * CEMENT_BAGS_PER_CUBIC_FT
  cementBagsRequired = cementBagsRequired * (1 + wastagePercentage / 100)

  // Calculate sand quantity
  const sandVolume = mortarVolume * (SAND_MORTAR_RATIO / (CEMENT_MORTAR_RATIO + SAND_MORTAR_RATIO))
  let sandRequired = sandVolume
  sandRequired = sandRequired * (1 + wastagePercentage / 100)

  // Calculate plaster quantity
  const plasterArea = grossWallArea
  const plasterThicknessInFeet = PLASTER_THICKNESS_INCHES / FEET_TO_INCHES
  let plasterMaterialRequired = plasterArea * plasterThicknessInFeet
  plasterMaterialRequired = plasterMaterialRequired * (1 + wastagePercentage / 100)

  return {
    totalWallLength,
    wallThickness: wallThicknessInFeet,
    wallVolume,
    grossWallArea,
    netWallArea,
    bricksRequired: Math.ceil(bricksRequired),
    cementBagsRequired,
    sandRequired,
    plasterArea,
    plasterMaterialRequired,
    wastagePercentage,
  }
}

/**
 * Calculate cost breakdown
 */
function calculateCosts(
  result: CalculationResult,
  costs: CostData,
  wallThickness: WallThickness
): CostBreakdown {
  const brickCost = result.bricksRequired * costs.brickRate
  const cementCost = result.cementBagsRequired * costs.cementRate
  const sandCost = result.sandRequired * costs.sandRate
  const plasterCost = result.plasterMaterialRequired * costs.plasterRate
  const laborCost = result.grossWallArea * costs.laborRate

  const totalMaterialCost = brickCost + cementCost + sandCost + plasterCost
  const grandTotal = totalMaterialCost + laborCost

  return {
    brickCost,
    cementCost,
    sandCost,
    plasterCost,
    laborCost,
    totalMaterialCost,
    grandTotal,
  }
}

/**
 * Format numbers for display
 */
export function formatCurrency(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

export function formatNumber(value: number, decimals: number = 2): string {
  return value.toFixed(decimals)
}

/**
 * Get display text for results
 */
export function getResultsText(result: CalculationResult, breakdown: CostBreakdown): string {
  return `
CONSTRUCTION MATERIAL COST ESTIMATE - INDIA

WALL DIMENSIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Wall Length: ${formatNumber(result.totalWallLength, 2)} feet
Wall Thickness: ${result.wallThickness.toFixed(3)} feet
Wall Volume: ${formatNumber(result.wallVolume, 4)} cubic feet

WALL AREA CALCULATIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Gross Area (including doors/windows): ${formatNumber(result.grossWallArea, 2)} sq ft
Net Area (after deductions): ${formatNumber(result.netWallArea, 2)} sq ft

MATERIAL REQUIREMENTS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Bricks Required: ${result.bricksRequired.toLocaleString()} bricks
Cement Required: ${formatNumber(result.cementBagsRequired, 2)} bags (50kg)
Sand Required: ${formatNumber(result.sandRequired, 4)} cubic feet
Plaster Area: ${formatNumber(result.plasterArea, 2)} sq ft
Plaster Material: ${formatNumber(result.plasterMaterialRequired, 4)} cubic feet
Wastage Factor: ${result.wastagePercentage}%

COST BREAKDOWN:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Bricks:          ${result.bricksRequired.toLocaleString()} × ${formatCurrency(breakdown.brickCost / result.bricksRequired)} = ${formatCurrency(breakdown.brickCost)}
Cement Bags:     ${formatNumber(result.cementBagsRequired, 2)} × ${formatCurrency(breakdown.cementCost / result.cementBagsRequired)} = ${formatCurrency(breakdown.cementCost)}
Sand:            ${formatNumber(result.sandRequired, 4)} × ${formatCurrency(breakdown.sandCost / result.sandRequired)} = ${formatCurrency(breakdown.sandCost)}
Plaster:         ${formatNumber(result.plasterMaterialRequired, 4)} × ${formatCurrency(breakdown.plasterCost / result.plasterMaterialRequired)} = ${formatCurrency(breakdown.plasterCost)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Material Cost:                    ${formatCurrency(breakdown.totalMaterialCost)}

Labor:           ${formatNumber(result.grossWallArea, 2)} sq ft × (rate) = ${formatCurrency(breakdown.laborCost)}

═══════════════════════════════════════════════════════════
GRAND TOTAL ESTIMATED COST:             ${formatCurrency(breakdown.grandTotal)}
═══════════════════════════════════════════════════════════
  `.trim()
}

/**
 * Get CSV format for export
 */
export function getCSVData(
  result: CalculationResult,
  breakdown: CostBreakdown,
  costs: CostData
): string {
  const lines = [
    'Construction Material Cost Estimate - India',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    'Item,Quantity,Rate,Amount',
    `Bricks,${result.bricksRequired},${costs.brickRate},${breakdown.brickCost}`,
    `Cement Bags,${result.cementBagsRequired.toFixed(2)},${costs.cementRate},${breakdown.cementCost}`,
    `Sand,${result.sandRequired.toFixed(4)},${costs.sandRate},${breakdown.sandCost}`,
    `Plaster Material,${result.plasterMaterialRequired.toFixed(4)},${costs.plasterRate},${breakdown.plasterCost}`,
    `Labor,${result.grossWallArea.toFixed(2)},${costs.laborRate},${breakdown.laborCost}`,
    '',
    `Total Material Cost,,,${breakdown.totalMaterialCost}`,
    `Grand Total,,,${breakdown.grandTotal}`,
  ]
  return lines.join('\n')
}
