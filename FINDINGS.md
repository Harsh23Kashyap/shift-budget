# Shift Budget

Related work: Paula Rodriguez-Diaz, Jackson A. Killian, Lily Xu, Arun Sai Suggala, Aparna Taneja and Milind Tambe, Flexible Budgets in Restless Bandits: A Primal-Dual Algorithm for Efficient Budget Allocation, AAAI 2023. Primary Google Research preprint with appendices: https://storage.googleapis.com/gweb-research2023-media/pubtools/6926.pdf . All 14 physical pages and 868 extracted lines read; rendered pages 3 and 10 inspected. Its ethical statement explicitly proposes capacity bounds. This implementation operationalizes that suggestion at tiny scale; it does not invent the problem, reproduce PDSG/Hawkins or establish a scalable improvement.

## Prospective experiment

Private execution freeze d0f2376 preceded outcomes. The 24 seeds are 90800–90823; three independent fully observed binary arms, four steps, four unit-cost activations. Reward is the number of good next states, maximum 12 good-state arm-steps. Passive probabilities are saved 20-denominator rationals; active transitions recover to good with certainty, following the selected paper's two-state synthetic family. No original experimental seeds/data, patient records, model calls or human outcomes.

Calendars [2,2,2,2], [0,2,2,2], [2,0,2,2] are maximum activation capacities, not required utilization. Each policy has the same known dynamics and total budget. Capacity-aware exact DP tracks remaining budget. The control re-solves the unrestricted exact problem at each actual state/budget, then clips its selected arms by immediate incremental gain. The quota reference distributes four slots roundrobin across capacity before observing states and ranks arms by immediate gain. Unrestricted exact value is a nonexecutable upper reference with a larger feasible set.

## Finding

Primary mean capacity-aware minus clipping reward, averaging calendars within each seed: **0.02771292711979165 good-state steps**, conditional 24-case bootstrap 95% interval **[0.01489875673524304,0.044337852296006876]**,2,000 resamples, seed 90899.18 case averages positive, 0 negative, 6 ties. The gain is small relative to 12. Dominance of an exact optimizer over a feasible policy is guaranteed, so wins are not a new algorithmic theorem; the measured quantity is the finite repair-regret magnitude. The bootstrap resamples authored cases and does not support a general workplace/health outcome claim.

| Calendar | Capacity-aware reward | Clip after planning | Quota greedy |
|---|---:|---:|---:|
| 1 | 9.349790235 | 9.348350891 | 9.031720794 |
| 2 | 8.632353933 | 8.627136765 | 8.602443033 |
| 3 | 9.129556574 | 9.053074305 | 8.961925281 |

All 72 case-calendar rows and rational values retained. No failed calendar, tie or weak gain was removed. This is a finite synthetic policy-engineering result, not the paper's reported 24%, 72% and 11% gains.

## Independent validation

Collector: exact Fraction top-down Bellman recursion. Independent checker: integer-scaled backward Bellman recursion with transition denominator 8,000, plus independent forward state/budget distributions for all policies. It reconstructs the unrestricted clipping control, quota allocation, exact policies, rational expectations, occupancies, primary mean and fixed bootstrap. All 34,560 saved actions satisfy both capacity and remaining budget. Every one of 72 rows validates. First and fresh collections pass and their two JSON files are byte-identical. Frozeninput/protocol/program hashes unchanged. Standard library only; no Gurobi or paid service.

The size limit matters:3 arms and 4 steps make exact planning feasible. No runtime scaling study, approximation guarantee, new fairness guarantee or evidence of superiority to the published scalable PDSG method. Supplementary code was not acquired: the author's page labels a code link pointing to the paper PDF, one focused GitHub query returned empty, lab requests failed, the AAAI article was denied by BotStopper and was not bypassed. These limits do not mean no code exists. The 14-page preprint contains unresolved reference placeholders and is identified explicitly.

## Application

A maintenance-policy inspection desk presents 24 saved cases and three calendars, four days of capacity slots, three machine state controls, remaining budget from 0 to 4, all three policy actions, expected reward bars, saved reachability under the exact policy, transitions and exports. An arbitrary test state is labelled if unreachable; it is not an observed trajectory. The finite opt-in four-day walkthrough keeps state and budget fixed. Changing a test state does not rewrite study outcomes.

Native checks: all 24 case selectors, all three C24 calendars, closed days and zero budget, all five budget values, all eight state combinations at one representative policy state, finite walkthrough completion, Next day, all five disclosures, the 72-row table, note save/cancel/reload, an actual C24/calendar 3/day 3/state 7/budget 4 export with actions 5/4/4 and the saved note checked exactly,the 320px phone calendar, actions and bars, desktop, dark view and larger text, with settings restored, skip-link Return focus and real 404/retry recovery. The first visual defect (active-day contrast and an inline quota label) was retained in private QA and fixed before publication.

Manual spoken reader, OS reduced-motion emulation, 200% zoom, full contrast, axe and print testing remain unperformed. Not all 72 calendars or 34,560 table entries were exercised through the native UI; all source projections are checked computationally. No outreach sent.
