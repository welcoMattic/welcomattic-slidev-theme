# welcomattic-slidev-theme

A light [Slidev](https://sli.dev/) theme: layouts, components, color palette and fonts.

## Install

```shell
bun add github:welcoMattic/welcomattic-slidev-theme
# or: npm install github:welcoMattic/welcomattic-slidev-theme
```

Requires `@slidev/cli` 52 or later.

## Use

In the headmatter of your `slides.md`:

```yaml
---
theme: welcomattic
---
```

Layouts: `cover`, `section`, `default`, `agenda`, `center`, `statement`, `fact`, `two-cols`, `about-me`, `closing`.

Components: `Card`, `CardGrid`, `Pillar`, `Logo`, `LogoGrid`, `ServiceGroup`, `Alert`.

Set `class: sec-authz`, `sec-authn`, `sec-rate` or `sec-gw` on a slide to give it a section color.

## Configure

The palette and fonts come with the theme (`slidev.defaults` in [`package.json`](./package.json)).
Any key can be overridden in the headmatter. The footer branding is per deck, with files from your `public/` folder:

```yaml
---
theme: welcomattic
fonts:
  sans: Inter
themeConfig:
  accents-purple: "#c32186"
  footer-logo: /my-event.svg       # footer logo, hidden on slide 1
  footer-logo-alt: My Event
  progress-walker: /walker.png     # optional image walking along the progress bar
  accents:                         # custom accents, usable as <Card accent="brand-blue">
    brand-blue: "#235ba8"
    brand-orange: "#f7941d"
---
```

Agenda slide (a preconfigured card grid, `cols` optional, defaults to 3):

```md
---
layout: agenda
cols: 3
---

# Agenda

<Card accent="brand-blue" icon="🧰" title="First chapter">Hook.</Card>
<Card :accent="2" icon="🧪" title="Second chapter">Hook.</Card>
```

Cover slide (first slide, every key optional):

```md
---
eyebrow: MY TALK
logo: /my-event.svg
logoAlt: My Event
chips: [OAuth2, OIDC, JWT]
speaker: Jane Doe
---

# A title with an <span class="accent">accent</span>
```

The design system is described in [`THEME.md`](./THEME.md) (in French).

## License

MIT. Based on [The Unnamed](https://github.com/estruyf/slidev-theme-the-unnamed) by Elio Struyf.
