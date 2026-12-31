import { AutoroutingPipelineSolver } from "@tscircuit/capacity-autorouter"
import type { CircuitJson } from "circuit-json"
import { getSimpleRouteJsonFromCircuitJson } from "@tscircuit/core"

const TARGET_PHASE = "highDensityRouteSolver"

export const solveForGlobalCapacityNodes = async (circuitJson: CircuitJson) => {
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuitJson as any,
  })

  const solver = new AutoroutingPipelineSolver(simpleRouteJson as any, {
    effort: 1,
  })

  // solver.solveUntilPhase() never returns when an earlier phase fails: step()
  // does nothing on a failed solver, so the current phase no longer changes.
  while (
    !solver.solved &&
    !solver.failed &&
    solver.getCurrentPhase() !== TARGET_PHASE
  ) {
    solver.step()
  }

  if (solver.failed) {
    throw new Error(
      `Routing analysis stopped in ${solver.getCurrentPhase()}: ${solver.error ?? "unknown error"}`,
    )
  }

  return solver.uniformPortDistributionSolver?.getOutput() ?? []
}
