---
name: regression-check
description: Check that a code change does not break existing functionality or modify unrelated behavior.
---


# Regression Check


Use this skill after implementing a meaningful change.


## Procedure


### Step 1 — Inspect Git State


Check the current git status.


Understand which files were modified.


### Step 2 — Inspect Diff


Review the changes.


Identify modifications unrelated to the requested task.


### Step 3 — Identify Protected Behavior


Determine which existing functionality was supposed to remain unchanged.


### Step 4 — Check Dependencies


Determine whether the modified code affects:


- routes
- APIs
- components
- state
- authentication
- database
- styling
- responsive behavior


### Step 5 — Run Verification


Run appropriate:


- build
- tests
- lint
- application checks


### Step 6 — Regression Review


Ask:


1. Does the requested change work?
2. Does existing functionality still work?
3. Did unrelated UI change?
4. Did unrelated code change?
5. Did an API contract change?
6. Did a route change?
7. Did authentication change?
8. Did responsive behavior change?


### Step 7 — Clean Up


Remove unnecessary changes.


Do not leave unrelated modifications in the final implementation.


### Step 8 — Report


Return:


- requested change
- files changed
- tests performed
- regression status
- remaining risks
