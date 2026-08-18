# UI Change Workflow


---


## Step 2 — Inspect Existing UI


Inspect:


- component
- parent
- child components
- styles
- responsive rules


---


## Step 3 — Define Protected UI


Explicitly identify what must remain unchanged.


---


## Step 4 — Implement Locally


Prefer modifying the smallest relevant component.


Avoid global CSS changes.


---


## Step 5 — Responsive Verification


Check:


- 360px
- 375px
- 390px
- 412px
- 430px
- desktop


---


## Step 6 — Visual Regression


Confirm unrelated UI has not changed.


---


## Step 7 — Diff Review


Inspect the final git diff.


Remove unrelated modifications.


---


## Step 8 — Final Verification


Confirm:


- requested UI change works
- existing UI works
- no horizontal overflow
- desktop works
- mobile works
