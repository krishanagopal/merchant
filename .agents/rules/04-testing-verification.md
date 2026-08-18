# Testing and Verification Rules
- API integration remains functional
- loading states remain functional
- error states remain functional


---


# Responsive Verification


For UI changes verify:


- 360px
- 375px
- 390px
- 412px
- 430px
- desktop


Check:


- no horizontal scrolling
- no content clipping
- no broken buttons
- no overlapping elements
- no unexpected resizing
- desktop is not broken by mobile fixes


---


# Backend Verification


For backend changes verify:


- server starts
- affected route works
- request format remains compatible
- response format remains compatible
- authentication remains functional
- authorization remains functional
- error handling remains functional


---


# Build Verification


When possible run:


npm run build


If tests exist, run the relevant tests.


If linting exists, run:


npm run lint


Do not claim tests passed unless they were actually run.


---


# Final Diff Verification


Before completion:


Inspect the git diff.


Confirm:


- only required files changed
- no debugging code remains
- no accidental console logs were added
- no unrelated formatting changes occurred
- no secrets were introduced
- no environment files were modified unnecessarily
