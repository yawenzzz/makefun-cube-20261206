# Symmetry-pruned adaptive Rubik's Cube solver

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

## v3: stronger admissible phase-one pruning

At startup, the solver builds a reverse breadth-first search table of 17,277,865 canonical orientation/slice states within eight moves of the phase-one subgroup. Symmetry reduction uses the existing twist, flip and slice transforms, including stabilizer normalization. The table is generated from cube move transitions, not from competition instances. During bounded search, the reverse distances eliminate additional impossible prefixes. No table data is shipped.

Local Node 24 Linux comparison with the v2 110-million-work search schedule (the baseline fallback was not needed); all five sets answered 10/10:

| Set | v2 | v3 |
|---|---:|---:|
| Public practice | 806875 | 806875 |
| Independent draw A | 833875 | 841530 |
| Independent draw B | 800267 | 813122 |
| Fresh independent draw C | 823165 | 837539 |
| Fresh independent draw D | 815637 | 840232 |

Two release-candidate practice executions on Linux Node 24 were byte-identical, 43.3–44.9 seconds and ~310 MiB peak RSS. Two native Mac Node 22 runs also matched byte-for-byte (16.1–16.3 seconds). Official Linux Node 22 grading and final rank are not yet verified. No guarantee of reward.
