import type { Direction } from "./bounds"
import {
  buildComponentSpatialIndex,
  type ComponentSpatialIndex,
  type SpatialComponent,
} from "./buildComponentSpatialIndex"
import { computeDirectionFreeSpace } from "./computeDirectionFreeSpace"
import type { DirectionalFreeSpace } from "./types"

export {
  buildComponentSpatialIndex,
  type ComponentSpatialIndex,
  type SpatialComponent,
}

export interface GetDirectionalFreeSpaceInput {
  spatialIndex: ComponentSpatialIndex
  componentIndex: number
  directions: Direction[]
}

export const getDirectionalFreeSpace = (
  ...args:
    | [input: GetDirectionalFreeSpaceInput]
    | [
        spatialIndex: ComponentSpatialIndex,
        componentIndex: number,
        directions: Direction[],
      ]
): Partial<Record<Direction, DirectionalFreeSpace>> => {
  const { spatialIndex, componentIndex, directions } =
    args.length === 1
      ? args[0]
      : {
          spatialIndex: args[0],
          componentIndex: args[1],
          directions: args[2],
        }
  const freeSpaceByDirection: Partial<Record<Direction, DirectionalFreeSpace>> =
    {}

  for (const direction of directions) {
    freeSpaceByDirection[direction] = computeDirectionFreeSpace({
      spatialIndex,
      componentIndex,
      direction,
    })
  }

  return freeSpaceByDirection
}
