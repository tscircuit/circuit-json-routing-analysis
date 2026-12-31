import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { solveForGlobalCapacityNodes } from "../lib"

/** A port at the origin connected to a pad at secondPadX on a 10mm x 10mm board. */
const createCircuitJson = (secondPadX: number) =>
  [
    {
      type: "pcb_board",
      pcb_board_id: "pcb_board_0",
      center: { x: 0, y: 0 },
      width: 10,
      height: 10,
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
      outline: [
        { x: -5, y: -5 },
        { x: 5, y: -5 },
        { x: 5, y: 5 },
        { x: -5, y: 5 },
      ],
    },
    {
      type: "source_trace",
      source_trace_id: "source_trace_0",
      connected_source_port_ids: ["source_port_1", "source_port_2"],
      connected_source_net_ids: [],
    },
    ...[0, secondPadX].map((x, index) => ({
      type: "pcb_port",
      pcb_port_id: `pcb_port_${index + 1}`,
      pcb_component_id: `pcb_component_${index + 1}`,
      source_port_id: `source_port_${index + 1}`,
      layers: ["top"],
      x,
      y: 0,
    })),
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "pcb_smtpad_2",
      pcb_component_id: "pcb_component_2",
      pcb_port_id: "pcb_port_2",
      layer: "top",
      shape: "rect",
      width: 0.5,
      height: 0.6,
      x: secondPadX,
      y: 0,
    },
  ] as unknown as CircuitJson

test("reports an error when a pad lies outside the board outline", async () => {
  await expect(
    solveForGlobalCapacityNodes(createCircuitJson(7.5)),
  ).rejects.toThrow("Routing analysis stopped in portPointPathingSolver")
})

test("returns capacity nodes when the pad is on the board", async () => {
  const nodes = await solveForGlobalCapacityNodes(createCircuitJson(3))

  expect(nodes.length).toBeGreaterThan(0)
})
