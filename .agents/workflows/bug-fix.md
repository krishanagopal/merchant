# Bug Fix Workflow


## Step 1 — Reproduce


Understand the reported problem.


Determine:


- expected behavior
- actual behavior
- reproduction steps


---


## Step 2 — Locate Root Cause


Do not immediately patch symptoms.


Inspect the relevant code and identify the actual root cause.


---


## Step 3 — Define Scope


Only modify code required to fix the bug.


---


## Step 4 — Preserve Existing Behavior


Identify functionality surrounding the bug that must remain unchanged.


---


## Step 5 — Implement Minimal Fix


Apply the smallest safe fix.


Do not refactor unrelated code.


---


## Step 6 — Verify


Verify:


- bug is fixed
- existing functionality remains intact
- build passes
- relevant tests pass


---


## Step 7 — Regression Check


Review git diff.


Ensure no unrelated changes were introduced.


---


## Step 8 — Report


Explain:


- root cause
- fix
- files changed
- verification
- regression status
