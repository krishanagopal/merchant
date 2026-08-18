# CRITICAL DEVELOPMENT PRINCIPLE


The existing application is the baseline of truth.


A user request to change one part of the application is NOT permission to change
other parts of the application.


Before changing code, understand what already works.


During implementation, make the smallest necessary change.


After implementation, verify that the requested change works AND that previously
working functionality still works.


If an unrelated change is not necessary, DO NOT MAKE IT.


If a regression is introduced, fix the regression before considering the task complete.


NEVER trade existing functionality for a new feature unless the user explicitly
requests that behavior change.


# Project Agent Instructions
Every request has a strict scope.


Do not modify unrelated:


- components
- pages
- routes
- APIs
- database models
- authentication
- authorization
- state management
- environment variables
- dependencies
- global CSS
- configuration
- responsive behavior


unless the request requires it.


## Minimal Change


Prefer the smallest implementation that satisfies the request.


Do not perform unrelated refactoring while implementing a feature.


Do not perform "while I'm here" improvements.


## Verification


Before declaring a task complete:


- verify the requested feature
- verify affected existing functionality
- inspect git diff
- check for unrelated modifications
- run relevant tests/build
- check responsive behavior when UI is affected


## Failure Handling


If implementation causes an existing feature to break:


STOP.


Fix the regression before continuing.


Never hide, ignore, or work around a regression.


## Communication


Before large or potentially risky changes:


Explain:


- what will change
- which files will change
- what existing behavior is protected
- possible regression risks


For small changes, proceed directly but still follow the same safety principles.


## Final Report


After completing work, report:


### Changed
What was actually changed.


### Preserved
Important existing functionality intentionally left unchanged.


### Verification
What was tested.


### Files Changed
List the files modified.


### Remaining Issues
Mention any unresolved issue.


Do not claim something was tested if it was not actually tested.
