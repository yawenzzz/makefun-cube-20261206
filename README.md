# Deterministic multi-view Rubik's Cube solver

Node 22, no dependencies. Run `node main.ts` with /input and /output as prescribed in the make.fun kit.

The licensed two-phase primitives are derived from the official MIT house baseline (see LICENSE and NOTICE). The new driver implements 24 proper cube orientations, inverse states, adaptive bound tightening, deterministic search budgets and independent replay validation. No table of solved instances is shipped.

Local public practice score: 700906 vs baseline 585405. Two independently generated local draws scored 756551 vs 596017 and 713988 vs 578017. All 30 cubes solved; repeat of the public practice output was identical. These are local official-checker results, not a platform score or a guarantee of a prize. Tested on Node 24 with ~15 seconds per set; official Node 22 container not tested.
