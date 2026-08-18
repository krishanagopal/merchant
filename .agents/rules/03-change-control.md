# Change Control Rules


If you notice something unrelated that could be improved:


DO NOT IMPLEMENT IT.


Instead mention it in:


"Optional Improvements"


at the end of the final response.


---


## File Modification Rule


Before editing each file ask:


"Is this file actually necessary for this request?"


If NO:


Do not modify it.


---


## Component Rule


If only one component needs modification:


Do not modify sibling components.


If only one section needs modification:


Do not modify the entire page.


---


## CSS Rule


Prefer local/component-level styles.


Do not change:


- global CSS
- Tailwind configuration
- theme tokens
- global typography


unless necessary.


---


## Architecture Rule


Do not introduce architectural changes during normal feature work.


Examples:


Do not convert:
- JavaScript → TypeScript
- Context → Redux
- CSS → Tailwind
- REST → GraphQL
- component architecture → another architecture


unless explicitly requested.


---


## Dependency Rule


Do not install packages unless:


1. The package is genuinely necessary.
2. The existing stack cannot reasonably accomplish the task.
3. The dependency change is relevant to the request.


Never install packages simply for convenience.
