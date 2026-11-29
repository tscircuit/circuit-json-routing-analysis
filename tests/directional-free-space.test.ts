import { expect, test } from "bun:test"
import {
  buildComponentSpatialIndex,
  getDirectionalFreeSpace,
} from "../lib/calculateDirectionalFreeSpace"
import { getNearbyComponents } from "../lib/getNearbyComponents"

test("detects narrow passive blockers within 5mm sweep without tunneling and handles empty boards", () => {
  const spatialIndex = buildComponentSpatialIndex([
    {
      name: "U1",
      bounds: { minX: -0.5, maxX: 0.5, minY: -0.5, maxY: 0.5 },
    },
    {
      name: "R_RIGHT",
      bounds: { minX: 1.5, maxX: 2.1, minY: -0.3, maxY: 0.3 },
    },
    {
      name: "R_LEFT",
      bounds: { minX: -2.3, maxX: -1.7, minY: -0.3, maxY: 0.3 },
    },
    {
      name: "R_TOP",
      bounds: { minX: -0.3, maxX: 0.3, minY: 1.9, maxY: 2.5 },
    },
    {
      name: "R_BOTTOM",
      bounds: { minX: -0.3, maxX: 0.3, minY: -2.7, maxY: -2.1 },
    },
    {
      name: "IC_FAR_RIGHT",
      bounds: { minX: 4.7, maxX: 6.7, minY: -1, maxY: 1 },
    },
  ])

  const freeSpace = getDirectionalFreeSpace(spatialIndex, 0, [
    "right",
    "left",
    "top",
    "bottom",
  ])

  expect(freeSpace.right?.isAtLeast).toBe(false)
  expect(freeSpace.right?.distanceMm).toBeCloseTo(1.0, 2)
  expect(freeSpace.left?.isAtLeast).toBe(false)
  expect(freeSpace.left?.distanceMm).toBeCloseTo(1.2, 2)
  expect(freeSpace.top?.isAtLeast).toBe(false)
  expect(freeSpace.top?.distanceMm).toBeCloseTo(1.4, 2)
  expect(freeSpace.bottom?.isAtLeast).toBe(false)
  expect(freeSpace.bottom?.distanceMm).toBeCloseTo(1.6, 2)

  expect(
    getNearbyComponents([], { minX: -5, maxX: 5, minY: -5, maxY: 5 }),
  ).toEqual([])
})
