# Adaptive middle-phase Rubik's Cube solver

Built for the [make.fun Rubik's Cube solver bounty](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206).

Node 22, no runtime dependencies. Run `node main.ts` with /input and /output as prescribed in the make.fun kit.

The search core is Shuang Chen's MIT-licensed min2phase.js, with explicitly credited modifications for work limits, premove length ranges, depth scheduling and axis ordering. The original first-version house-model verifier and two-phase fallback are MIT-licensed (see NOTICE). Our original driver first secures valid solutions, then allocates a deterministic global work budget among the hardest cubes, exploring alternate middle-phase splits with progressively tightened bounds and replay-verifying every accepted improvement. All output derives only from the input cube state; no known answers, training instances, seeds, or tables of solved instances are shipped.

Local comparison against our first submitted solver, using the official checker:

| Set | First version | Adaptive version |
|---|---:|---:|
| Public practice | 700906 | 806875 |
| Local draw A | 745159 | 803707 |
| Local draw B | 747413 | 835783 |
| Local draw C | 732005 | 788425 |

All 40 cubes solved. The Node 22 native Mac practice runs produced byte-identical output in 19–21 seconds, peak RSS below 92 MB. A Linux single-CPU Node 24 test of the same search schedule (without the rarely needed fallback) produced the same practice score in ~40 seconds; two additional local draws took ~41–42 seconds. The official Node 22 container and final set are not yet evaluated. These are local results, not a platform rank or any guarantee of reward.
