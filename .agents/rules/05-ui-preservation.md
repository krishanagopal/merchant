# UI Preservation Rules
---


# Reference Screenshot Rule


When a reference screenshot is provided:


Use it as the visual reference for the requested area.


Do not interpret a screenshot as permission to redesign the entire application.


---


# Existing Design System


Preserve existing:


- colors
- typography
- spacing
- border radius
- shadows
- animations
- component patterns


unless the user explicitly asks to change them.


---


# Responsive Rule


A mobile change must not break desktop.


A desktop change must not break mobile.


When modifying responsive UI, check both.


---


# Global CSS


Do not modify global styles when a local solution is possible.


Avoid unnecessary changes to:


- body
- html
- root
- global typography
- global colors
- global spacing
- Tailwind configuration


---


# Animation Rule


Do not add animations to unrelated elements.


Do not modify existing animations unless required.


---


# Layout Rule


Do not change:


- page width
- container behavior
- global padding
- global margins
- viewport behavior


unless the task specifically requires it.
