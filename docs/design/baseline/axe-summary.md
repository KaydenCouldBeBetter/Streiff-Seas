# axe-core summary

506 captures were checked with axe-core 4.14.1, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, plus the rules `color-contrast-enhanced` and `target-size` switched on explicitly. Violations do not fail a run. The per-capture JSON is in `axe/`.

## Proof that the two extra rules ran

Every capture records in which list axe put each rule. A rule that ends up in "missing" did not run.

| Rule | In violations | In passes | In incomplete | In inapplicable | Missing |
|---|---|---|---|---|---|
| color-contrast-enhanced | 0 | 506 | 0 | 0 | 0 |
| target-size | 0 | 506 | 0 | 0 | 0 |

## Violations

| Rule | Impact | Captures | Rows affected | Example selector |
|---|---|---|---|---|
| label-content-name-mismatch | serious | 50 | AUTH-01b, AUTH-02a, AUTH-02b, AUTH-02c, LB-01a, LB-01c, LB-01e, LB-01f, LB-01g, ORG-08a, ORG-08b, ORG-08d, ORG-09a, ORG-09b, ORG-09c | `.nav-bar-back (AUTH-01b-dark-1440)` |
| aria-prohibited-attr | serious | 4 | ORG-07a | `section:nth-child(2) > .hash-block > .hash-text[aria-label="SHA-256 hash, 64 characters"] (ORG-07a-dark-1440)` |
| scrollable-region-focusable | serious | 4 | ORG-08d, RULES-01a | `.screen-content (ORG-08d-dark-390)` |

## Incomplete (axe could not decide; a person has to look)

| Rule | Impact | Captures | Rows affected | Example selector |
|---|---|---|---|---|
| color-contrast | serious | 364 | EVT-01a, EVT-01b, EVT-01c, EVT-01d, EVT-02a, EVT-02b, EVT-02c, EVT-02d, EVT-02e, EVT-02f, EVT-02g, EVT-02h, EVT-02i, EVT-02j, EVT-02k, EVT-02m, EVT-03a, EVT-03b, JDG-00a, JDG-00b, JDG-01a, JDG-01b, JDG-01c, JDG-01f, JDG-01g, JDG-02a, JDG-02b, JDG-02c, JDG-02d, JDG-02e, JDG-02f, JDG-02g, JDG-02h, JDG-02i, JDG-02j, JDG-03a, JDG-03b, JDG-04a, JDG-04b, JDG-05a, JDG-05b, JDG-05c, LB-01a, LB-01c, LB-01d, LB-01e, LB-01f, LB-01g, LB-02a, LB-02b, LB-03a, LB-03b, MY-01a, MY-01b, MY-01c, MY-02a, MY-02b, MY-02c, MY-02d, MY-02e, MY-02f, MY-02g, MY-02h, MY-02i, MY-03a, MY-03b, MY-03c, MY-04a, MY-04b, MY-04c, MY-05a, MY-05b, MY-05c, MY-06a, ORG-01a, ORG-01b, ORG-01c, ORG-01d, ORG-01e, ORG-02a, ORG-02b, ORG-02c, ORG-03a, ORG-03b, ORG-04a, ORG-04b, ORG-04c, ORG-05a, ORG-05b, ORG-05c, ORG-06a, ORG-06b, ORG-06c, ORG-07a, ORG-08a, ORG-08b, ORG-08d, ORG-09a, ORG-09b, ORG-09c, ORG-10a, ORG-10b, PRF-01a, PRF-01b, PRF-01c, PRF-01d, PRF-01e, PRF-01f, PRF-01g, RULES-01a, SUB-01a, SUB-01b, SUB-01c, SUB-01d, SUB-01e, SUB-02a, SUB-02b, SUB-02c, SUB-02d, SUB-02e | `footer (EVT-01a-dark-1440)` |
| label-content-name-mismatch | serious | 38 | ORG-02a, ORG-02b, ORG-02c, ORG-03a, ORG-06a, ORG-06c, PRF-01a, PRF-01b, PRF-01c, PRF-01d, PRF-01e, PRF-01f, PRF-01g | `#event-code-word-on (ORG-02a-dark-1440)` |
| aria-prohibited-attr | serious | 10 | LB-01a, LB-01c, LB-01e, LB-01f, LB-01g | `tr:nth-child(1) > td:nth-child(5) > .t-secondary[aria-label="None"] (LB-01a-dark-1440)` |
