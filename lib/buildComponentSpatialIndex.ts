import Flatbush from "flatbush"
import type { Bounds } from "./types"

export interface SpatialComponent {
  name: string
  bounds: Bounds
}

export interface ComponentSpatialIndex {
  components: SpatialComponent[]
  index: Flatbush | null
}

export const buildComponentSpatialIndex = (
  components: SpatialComponent[],
): ComponentSpatialIndex => {
  if (components.length === 0) {
    return { components, index: null }
  }

  const index = new Flatbush(components.length)
  for (const component of components) {
    index.add(
      component.bounds.minX,
      component.bounds.minY,
      component.bounds.maxX,
      component.bounds.maxY,
    )
  }
  index.finish()

  return { components, index }
}
