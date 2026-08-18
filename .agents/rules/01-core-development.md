# Core Development Rules


Do not rewrite working code unless required.


Do not replace an existing implementation merely because a different approach
appears cleaner or more modern.


## Rule 2 — Understand Before Editing


Before modifying a file:


- inspect the relevant code
- understand its purpose
- identify dependencies
- identify callers
- identify affected UI
- identify related APIs


Never blindly edit based only on filenames.


## Rule 3 — Minimal Surface Area


Change the smallest possible number of files.


Prefer:


1 file change


over:


5 file changes


when both solutions provide the same result.


## Rule 4 — No Unrequested Refactoring


Do not:


- rename unrelated variables
- reorganize unrelated files
- rewrite components
- change architecture
- upgrade dependencies
- change APIs
- change database schemas
- change authentication


unless explicitly required.


## Rule 5 — Preserve Contracts


Existing contracts must remain stable unless explicitly changed.


This includes:


- API endpoints
- request formats
- response formats
- component props
- route paths
- database fields
- authentication behavior
- local storage keys
- environment variables


## Rule 6 — Ask When Scope Is Ambiguous


If a requested change could reasonably affect unrelated functionality,
prefer the narrower interpretation.


Do not expand scope based on assumptions.
