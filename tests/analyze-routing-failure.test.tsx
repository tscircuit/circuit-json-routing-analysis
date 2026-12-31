import { expect, test } from "bun:test"
import { renderCircuit } from "./fixtures/renderCircuit"

test("reports the autorouter error when a connection leaves the board outline", async () => {
  const circuitJson = await renderCircuit(
    <board
      outline={[
        { x: -5, y: -5 },
        { x: 5, y: -5 },
        { x: 5, y: 5 },
        { x: -5, y: 5 },
      ]}
    >
      <resistor name="R1" resistance="1k" footprint="0402" />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={8} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )

  // A synchronous solver loop would also block Bun's in-process test timeout.
  const result = Bun.spawnSync(
    [
      process.execPath,
      "--eval",
      `import { AutoroutingPipelineSolver } from "@tscircuit/capacity-autorouter"
       import { analyzeRouting } from "./lib/index"

       // Let the real solver fail within the regression test's time budget.
       const step = AutoroutingPipelineSolver.prototype.step
       AutoroutingPipelineSolver.prototype.step = function () {
         this.MAX_ITERATIONS = 1_000
         step.call(this)
       }

       await analyzeRouting(await Bun.stdin.json())`,
    ],
    {
      cwd: `${import.meta.dir}/..`,
      stdin: Buffer.from(JSON.stringify(circuitJson)),
      stderr: "pipe",
      timeout: 8_000,
      killSignal: "SIGKILL",
    },
  )

  expect(result.exitedDueToTimeout).toBe(false)
  expect(result.exitCode).toBe(1)
  expect(result.stderr.toString()).toContain(
    "ran out of iterations (MAX_ITERATIONS=1000)",
  )
}, 10_000)
