# Research Notes — Anti-Template Design & Cinema Portfolio Craft

Written before UI code to establish design constraints and review criteria for Srimanth Lashkar's filmmaker portfolio.

## 10 Tells That Make Websites Look AI-Generated (To Avoid)

1. **Indigo/purple-on-dark gradients and blurred glows.** Default starter-kit palettes and radial blobs behind headlines immediately signal template output.
2. **One-font-fits-all default sans-serif (`Inter`, `Geist`, `Roboto`).** Using a single framework font at uniform or ultra-thin weights leaves no typographic voice.
3. **Gradient-tinted or single-italic-word headlines.** Cosmetic emphasis tricks compensate for weak hierarchy instead of using scale, weight, and real contrast.
4. **Card boxes around every piece of content.** Wrapping every link, credit, and section in identical rounded rectangles with uniform padding, borders, or drop shadows creates interchangeable UI soup.
5. **Centered hero with pill badge, subtitle, and two CTA buttons.** The default SaaS landing-page skeleton ("hero + two buttons" above a bento grid) ignores the subject's actual medium and hierarchy.
6. **Symmetrical icon-on-top feature grids.** Equal three- or six-column cells with outline icons and equal-length blurbs flatten priority across items that aren't actually equal.
7. **Glassmorphism, blur, and soft drop shadows.** Translucent panels and elevation tokens mimic mockups instead of disciplined flat editorial craft.
8. **Generic, swappable copy and invented proof.** Bio taglines, stat counters, skill bars, and fake testimonials fail the swap test—they could sit on any portfolio without changing a word.
9. **Gratuitous chrome and motion.** Custom cursors, floating particles, pulsing dots, and identical fade-up reveals on every section add distraction rather than structure.
10. **Stock, generated, or placeholder-masquerading imagery.** Missing or fake visuals undermine credibility faster than an honest, unpretentious placeholder for an unreleased film.

## 5 Principles to Apply

1. **Two-token discipline and structural rules.** Use only Ink (`#0E0E0C`) and Bone (`#E9E4D8`), zero gradients or shadows, and crisp `1px solid` rules so typography and film stills carry all hierarchy.
2. **Subject-native typography and rhythm.** Pair an ultra-condensed, heavy display face (`Big Shoulders Display` 800) with the screenplay typeface (`Courier Prime`) so the page reads like a title sequence followed by a cue sheet.
3. **Real work front and center with honest gaps.** Lead immediately with the latest film, use real downloaded YouTube stills matched to each film title, mark the upcoming release with an explicit still-coming-soon panel, and list unreleased works plainly without fake thumbnails or dead links.
4. **Purposeful asymmetry and hard cuts.** Alternate spans on the contact sheet (`7+5`, then `4+4+4`), pair a full-width cue-sheet list with a fixed 16:9 preview frame, and swap states (intro cuts, row inversions, thumbnail changes) instantaneously like film splices rather than soft cross-fades.
5. **Restraint, specificity, and complete accessibility.** Include only provided credits and links—zero invented bio, contact info, or filler copy—while enforcing semantic HTML, keyboard focus parity with hover, `prefers-reduced-motion` support, responsive single-column reflow, and strong contrast.
