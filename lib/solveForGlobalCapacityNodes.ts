import { AutoroutingPipelineSolver } from "@tscircuit/capacity-autorouter"
import { getSimpleRouteJsonFromCircuitJson } from "@tscircuit/core"
import type { CircuitJson } from "circuit-json"

export const solveForGlobalCapacityNodes = async (circuitJson: CircuitJson) => {
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuitJson as any,
  })

  const solver = new AutoroutingPipelineSolver(simpleRouteJson as any, {
    effort: 1,
  })

  const targetPhase = "highDensityRouteSolver"
  while (
    !solver.failed &&
    !solver.solved &&
    solver.getCurrentPhase() !== targetPhase
  ) {
    solver.step()
  }

  const phase = solver.getCurrentPhase()
  if (solver.failed || phase !== targetPhase) {
    throw new Error(
      `Routing analysis stopped in ${phase}: ${solver.error ?? `expected to reach ${targetPhase}`}`,
    )
  }

  const distributionSolver = solver.uniformPortDistributionSolver
  if (!distributionSolver) {
    throw new Error(
      `Routing analysis has no port distribution output: ${solver.error ?? "uniformPortDistributionSolver is missing"}`,
    )
  }

  return distributionSolver.getOutput()
}
