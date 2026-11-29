import { doBoundsIntersect, type Direction } from "./bounds"
import type { ComponentSpatialIndex } from "./buildComponentSpatialIndex"
import type { Bounds, DirectionalFreeSpace } from "./types"

const MAX_FREE_SPACE_MM = 5
const BINARY_SEARCH_ITERATIONS = 10

export interface ComputeDirectionFreeSpaceInput {
  spatialIndex: ComponentSpatialIndex
  componentIndex: number
  direction: Direction
}

export const computeDirectionFreeSpace = ({
  spatialIndex,
  componentIndex,
  direction,
}: ComputeDirectionFreeSpaceInput): DirectionalFreeSpace => {
  const component = spatialIndex.components[componentIndex]
  if (!component || !spatialIndex.index) {
    return { distanceMm: MAX_FREE_SPACE_MM, isAtLeast: true }
  }

  const base = component.bounds
  const fullSwept: Bounds =
    direction === "left"
      ? {
          minX: base.minX - MAX_FREE_SPACE_MM,
          maxX: base.maxX,
          minY: base.minY,
          maxY: base.maxY,
        }
      : direction === "right"
        ? {
            minX: base.minX,
            maxX: base.maxX + MAX_FREE_SPACE_MM,
            minY: base.minY,
            maxY: base.maxY,
          }
        : direction === "top"
          ? {
              minX: base.minX,
              maxX: base.maxX,
              minY: base.minY,
              maxY: base.maxY + MAX_FREE_SPACE_MM,
            }
          : {
              minX: base.minX,
              maxX: base.maxX,
              minY: base.minY - MAX_FREE_SPACE_MM,
              maxY: base.maxY,
            }

  const rawIndexes = spatialIndex.index.search(
    fullSwept.minX,
    fullSwept.minY,
    fullSwept.maxX,
    fullSwept.maxY,
  )

  const blockers: Bounds[] = []
  for (const candidateIndex of rawIndexes) {
    if (candidateIndex === componentIndex) continue
    const candidate = spatialIndex.components[candidateIndex]
    if (!candidate || !doBoundsIntersect(fullSwept, candidate.bounds)) continue
    if (doBoundsIntersect(base, candidate.bounds)) {
      return { distanceMm: 0, isAtLeast: false }
    }
    blockers.push(candidate.bounds)
  }

  if (blockers.length === 0) {
    return { distanceMm: MAX_FREE_SPACE_MM, isAtLeast: true }
  }

  let low = 0
  let high = MAX_FREE_SPACE_MM
  for (
    let iteration = 0;
    iteration < BINARY_SEARCH_ITERATIONS;
    iteration += 1
  ) {
    const mid = (low + high) / 2
    const swept: Bounds =
      direction === "left"
        ? {
            minX: base.minX - mid,
            maxX: base.maxX,
            minY: base.minY,
            maxY: base.maxY,
          }
        : direction === "right"
          ? {
              minX: base.minX,
              maxX: base.maxX + mid,
              minY: base.minY,
              maxY: base.maxY,
            }
          : direction === "top"
            ? {
                minX: base.minX,
                maxX: base.maxX,
                minY: base.minY,
                maxY: base.maxY + mid,
              }
            : {
                minX: base.minX,
                maxX: base.maxX,
                minY: base.minY - mid,
                maxY: base.maxY,
              }

    let hit = false
    for (const blocker of blockers) {
      if (doBoundsIntersect(swept, blocker)) {
        hit = true
        break
      }
    }
    if (hit) {
      high = mid
    } else {
      low = mid
    }
  }

  return { distanceMm: low, isAtLeast: false }
}
