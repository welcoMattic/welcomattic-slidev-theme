---
theme: ./
title: welcomattic-slidev-theme
layout: cover
themeConfig:
  accents:
    demo-blue: "#235ba8"
    demo-orange: "#f7941d"
---

# Theme demo

A tour of the layouts and components

---
layout: section
class: sec-authz
---

<div class="section-index">01</div>

# Section title

---
class: sec-authz
---

# Default layout

A subtitle line under the title

- A bullet point that reads on its own
- Another bullet point, with **bold** text and `inline code`

<div class="slide-punch">The sentence the slide lands on, with a <b>colored</b> word.</div>

---
class: sec-authn
---

# Cards

<CardGrid :cols="3">
  <Card :accent="1" icon="🔑" title="First">Body of the first card.</Card>
  <Card :accent="4" icon="🛡️" title="Second">Body of the second card.</Card>
  <Card :accent="7" icon="⏱️" title="Third">Body of the third card.</Card>
</CardGrid>

---
layout: agenda
cols: 3
---

# Agenda

<Card accent="demo-blue" icon="🧰" title="Premier chapitre">Accroche du premier chapitre.</Card>
<Card accent="demo-orange" icon="🧪" title="Deuxième chapitre">Accroche du deuxième chapitre.</Card>
<Card :accent="4" icon="⚙️" title="Troisième chapitre">Accroche du troisième chapitre, avec l'accent par index.</Card>

---
class: sec-rate
---

# Pillars and alerts

<CardGrid :cols="2">
  <Pillar :accent="2" icon="📐" title="Pillar" tag="TAG" question="A question?" lead="A short lead.">Pillar body.</Pillar>
  <Pillar :accent="6" icon="🧭" title="Another pillar" tag="TAG" question="Another question?" lead="Another lead.">Pillar body.</Pillar>
</CardGrid>

<Alert type="info">An informational callout.</Alert>

---
class: sec-gw
---

# Code

```ts
function greet(name: string): string {
  return `Hello, ${name}`
}
```

<div class="slide-note">A discreet note that qualifies what precedes.</div>

---
layout: two-cols
---

# Left

Content on the left

::right::

# Right

Content on the right

---
layout: statement
---

# A statement

---
layout: fact
---

# 100%

A fact to remember

---
layout: center
---

# Centered title

---
layout: closing
---

<div class="closing-eyebrow">THEME DEMO</div>

# <span class="accent">Thank you!</span>
