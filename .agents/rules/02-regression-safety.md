# Regression Safety Rules


# After Editing


Perform a regression check.


Verify:


## Existing Features


- navigation still works
- existing buttons still work
- existing forms still work
- API calls still work
- authentication still works
- existing state still works
- existing loading states still work
- existing error handling still works


## UI


- existing components remain intact
- desktop remains functional
- mobile remains functional
- no horizontal overflow
- no accidental layout changes


---


# Git Diff Check


Inspect the final diff.


For every changed line ask:


"Was this change necessary for the user's request?"


If NO:


REVERT IT.


---


# Regression Failure


If an existing feature breaks:


1. Stop.
2. Identify the cause.
3. Restore the previous behavior.
4. Re-implement the requested change more safely.
5. Test again.


Never continue building on top of a regression.


---


# Completion Rule


A feature is NOT complete merely because the new feature works.


It is complete only when:


NEW FEATURE works


AND


EXISTING FEATURES still work.
