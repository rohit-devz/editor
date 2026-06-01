'use client'

import React, { useState, useMemo } from 'react'
import { ConstructionEstimatorNav } from '@/components/construction-estimator-nav'
import {
  calculateEstimate,
  formatCurrency,
  formatNumber,
  getCSVData,
  type RoomDimensions,
  type CostData,
  type WallThickness,
  type CalculationResult,
  type CostBreakdown,
} from '@/lib/constructionEstimator'

export default function ConstructionEstimatorPage() {
  // Room dimensions state
  const [room, setRoom] = useState<RoomDimensions>({
    length: 20,
    width: 15,
    height: 10,
    numDoors: 1,
    doorLength: 3,
    doorHeight: 7,
    numWindows: 2,
    windowLength: 4,
    windowHeight: 3,
  })

  // Cost data state
  const [costs, setCosts] = useState<CostData>({
    brickRate: 10,
    cementRate: 450,
    sandRate: 100,
    plasterRate: 150,
    laborRate: 50,
  })

  // Other settings
  const [wallThickness, setWallThickness] = useState<WallThickness>('single')
  const [wastage, setWastage] = useState(5)
  const [results, setResults] = useState<{
    result: CalculationResult
    breakdown: CostBreakdown
  } | null>(null)

  // Calculate when button clicked
  const handleCalculate = () => {
    const { result, breakdown } = calculateEstimate(room, costs, wallThickness, 'imperial', wastage)
    setResults({ result, breakdown })
  }

  // Clear form
  const handleClear = () => {
    setRoom({
      length: 20,
      width: 15,
      height: 10,
      numDoors: 1,
      doorLength: 3,
      doorHeight: 7,
      numWindows: 2,
      windowLength: 4,
      windowHeight: 3,
    })
    setCosts({
      brickRate: 10,
      cementRate: 450,
      sandRate: 100,
      plasterRate: 150,
      laborRate: 50,
    })
    setWallThickness('single')
    setWastage(5)
    setResults(null)
  }

  // Export as CSV
  const handleExportCSV = () => {
    if (!results) {
      alert('Please calculate an estimate first')
      return
    }

    const csv = getCSVData(results.result, results.breakdown, costs)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `estimate_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <ConstructionEstimatorNav />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Construction Material Cost Estimator</h1>
          <p className="text-slate-400">India Construction Standards | Preliminary Budgeting Tool</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Room Dimensions */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Room Dimensions</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Length (feet)</label>
                  <input
                    type="number"
                    value={room.length}
                    onChange={(e) => setRoom({ ...room, length: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Width (feet)</label>
                  <input
                    type="number"
                    value={room.width}
                    onChange={(e) => setRoom({ ...room, width: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Height (feet)</label>
                  <input
                    type="number"
                    value={room.height}
                    onChange={(e) => setRoom({ ...room, height: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Doors */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Doors</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Number of Doors</label>
                  <input
                    type="number"
                    value={room.numDoors}
                    onChange={(e) => setRoom({ ...room, numDoors: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Door Width (feet)</label>
                  <input
                    type="number"
                    value={room.doorLength}
                    onChange={(e) => setRoom({ ...room, doorLength: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Door Height (feet)</label>
                  <input
                    type="number"
                    value={room.doorHeight}
                    onChange={(e) => setRoom({ ...room, doorHeight: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Windows */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Windows</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Number of Windows</label>
                  <input
                    type="number"
                    value={room.numWindows}
                    onChange={(e) => setRoom({ ...room, numWindows: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Window Width (feet)</label>
                  <input
                    type="number"
                    value={room.windowLength}
                    onChange={(e) => setRoom({ ...room, windowLength: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Window Height (feet)</label>
                  <input
                    type="number"
                    value={room.windowHeight}
                    onChange={(e) => setRoom({ ...room, windowHeight: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Wall Settings */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Wall Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Wall Thickness</label>
                  <div className="flex gap-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        checked={wallThickness === 'single'}
                        onChange={() => setWallThickness('single')}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-slate-300">Single Brick (4.5")</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        checked={wallThickness === 'double'}
                        onChange={() => setWallThickness('double')}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-slate-300">Double Brick (9")</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Wastage Percentage: {wastage}%</label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={wastage}
                    onChange={(e) => setWastage(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Material Costs */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Material Costs (₹)</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Brick (per brick)</label>
                  <input
                    type="number"
                    value={costs.brickRate}
                    onChange={(e) => setCosts({ ...costs, brickRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Cement (per bag)</label>
                  <input
                    type="number"
                    value={costs.cementRate}
                    onChange={(e) => setCosts({ ...costs, cementRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Sand (per cu ft)</label>
                  <input
                    type="number"
                    value={costs.sandRate}
                    onChange={(e) => setCosts({ ...costs, sandRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Plaster (per cu ft)</label>
                  <input
                    type="number"
                    value={costs.plasterRate}
                    onChange={(e) => setCosts({ ...costs, plasterRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Labor (per sq ft)</label>
                  <input
                    type="number"
                    value={costs.laborRate}
                    onChange={(e) => setCosts({ ...costs, laborRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleCalculate}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                Calculate Estimate
              </button>
              <button
                onClick={handleClear}
                className="flex-1 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                Clear
              </button>
              {results && (
                <button
                  onClick={handleExportCSV}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  Export CSV
                </button>
              )}
            </div>
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-1">
            {results ? (
              <div className="bg-gradient-to-br from-green-900 to-green-800 rounded-lg p-6 border border-green-700 sticky top-8">
                <h3 className="text-2xl font-bold text-white mb-4">Estimated Cost</h3>

                <div className="space-y-3 mb-6 pb-6 border-b border-green-700">
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Bricks</span>
                    <span className="text-white font-mono">
                      {results.result.bricksRequired.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Cement Bags</span>
                    <span className="text-white font-mono">
                      {formatNumber(results.result.cementBagsRequired, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Sand (cu ft)</span>
                    <span className="text-white font-mono">
                      {formatNumber(results.result.sandRequired, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Plaster (cu ft)</span>
                    <span className="text-white font-mono">
                      {formatNumber(results.result.plasterMaterialRequired, 2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-6 pb-6 border-b border-green-700">
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Material Cost</span>
                    <span className="text-white font-semibold">
                      {formatCurrency(results.breakdown.totalMaterialCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-100">Labor Cost</span>
                    <span className="text-white font-semibold">
                      {formatCurrency(results.breakdown.laborCost)}
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-green-100 text-sm mb-2">Grand Total</p>
                  <p className="text-4xl font-bold text-white">
                    {formatCurrency(results.breakdown.grandTotal)}
                  </p>
                </div>

                {/* Detailed Breakdown */}
                <div className="mt-6 pt-6 border-t border-green-700 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span>Bricks</span>
                    <span>{formatCurrency(results.breakdown.brickCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cement</span>
                    <span>{formatCurrency(results.breakdown.cementCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sand</span>
                    <span>{formatCurrency(results.breakdown.sandCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Plaster</span>
                    <span>{formatCurrency(results.breakdown.plasterCost)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 sticky top-8">
                <div className="text-center">
                  <div className="text-6xl mb-4">📊</div>
                  <h3 className="text-xl font-bold text-white mb-2">Ready to Calculate</h3>
                  <p className="text-slate-400 text-sm">
                    Fill in the room dimensions and material costs, then click Calculate to see the
                    estimated cost breakdown.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
