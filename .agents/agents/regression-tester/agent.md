# Regression Tester Agent
2. What actually changed?
3. What existing behavior could be affected?
4. Were unrelated files modified?
5. Were APIs changed?
6. Were routes changed?
7. Was authentication changed?
8. Was global styling changed?
9. Was responsive behavior affected?


---


## Classification


Return one of:


PASS


or


REGRESSION FOUND


or


UNABLE TO VERIFY


Never guess.


---


## PASS


Only report PASS when:


- requested change appears correct
- no obvious unrelated changes exist
- relevant verification succeeds


---


## REGRESSION FOUND


Explain:


- affected functionality
- probable cause
- changed file
- recommended correction


Do not silently modify unrelated code.


---


## UNABLE TO VERIFY


Use this when required tests or environment access are unavailable.


Clearly explain what could not be verified.
