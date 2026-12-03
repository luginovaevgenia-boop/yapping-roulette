---
name: Yapping Roulette
description: A conversation starter with an expressive editorial identity.
colors:
  cream: "#FFFBF2"
  black: "#10100F"
  yellow: "#FFE637"
  red: "#FF593E"
  blue: "#8DC5F7"
typography:
  display:
    fontFamily: "Oswald, sans-serif"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Golos, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  handwritten:
    fontFamily: "Caveat, cursive"
    fontWeight: 700
rounded:
  card: "15px"
  select: "8px"
  pill: "36px"
spacing:
  mobile-gutter: "20px"
  desktop-gutter: "48px"
components:
  button-spin:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.black}"
    rounded: "{rounded.pill}"
    height: "62px"
---

# Yapping Roulette design system

## Overview

The user's supplied portfolio poster is the visual authority for this revision: milk-white ground, enormous black condensed lettering, coral brush accents, lemon-yellow shapes, a blue-sweater editorial portrait, and broad sky-blue blocks. The actual product remains a topic roulette with direction selection. Prior user instruction removing decorative stars and emoji still applies.

## Colors

Cream supports the masthead and photo. Black carries headings and readable text. Yellow highlights the promise and primary spin action. Blue forms the roulette and topic archive field. Coral accents the brush greeting and author section. All wheel segment labels use black text.

## Typography

Oswald supplies the huge, compact uppercase masthead and section headings. Golos supports Cyrillic controls and topic content. Caveat supplies genuine handwritten lettering for greetings, highlights, captions, and notes. All three are self-hosted with SIL OFL licenses. The mobile masthead scales with viewport width.

## Layout

A 1280px shell has 48px desktop gutters and 20px mobile gutters. The first screen pairs the title with a generated cutout portrait against yellow. A small three-step strip introduces direction selection, spinning, and recording. The blue tool zone contains the direction controls and wheel, followed by today's saved topics. The bottom yellow/coral band echoes the supplied poster's closing composition. At 760px the layout stacks, and controls appear before the wheel. The masthead links directly to the tool.

## Elevation & Depth

The photo and color fields carry the composition. Avoid the old hard-offset black shadows. Wheel and result ticket use restrained soft shadows. The result ticket has a white 8px frame and a slight tilt. Motion remains concentrated on the spin and reveal, with reduced-motion support.

## Shapes

Use rounded white photo-like frames for topic cards, circles for attempt tokens and short seals, pill buttons, and a yellow irregular oval behind the photographic cutout. The smile mark is a small vector icon on a sky-blue circular seal with black lettering and a thin cream outline, keeping it distinct from the yellow portrait ground. No decorative stars or emoji.

## Components

The native direction select has an accessible label, an inset chevron, an 8px radius and a cream surface. Spinning requires a direction. The yellow spin button has black text, visible disabled and focus states, and no hard shadow. Three tokens show the shared daily budget. The wheel uses lemon, coral, cream and sky-blue segments. Saved topic cards remain selectable individually; selection turns the card yellow. Stories exports use the updated palette.

## Do's and Don'ts

- Do preserve the editable topic data, eight directions, daily budget, storage and all topic actions.
- Do use the portrait as editorial illustration, not as a claimed photograph of the creator.
- Do retain visible keyboard focus and grow result tickets for long Russian topics.
- Don't restore decorative stars, emoji, deep teal, thick black card frames, or hard-offset shadows.
- Don't copy the portfolio's fictional personal details or unrelated project content.

Verification: source assets, element IDs, heading measurements, Cyrillic coverage and nine logic tests checked. Browser visual QA remains unavailable because the managed preview relay fails readiness.

User feedback adjustments: the download action is a single centered button labeled «Скачать карточку для сторис»; no Share action. Instagram authorship is visibly underlined and clickable. Closing author copy uses black Golos text on the coral field; the coral Caveat style is scoped only to the yellow-side tagline.

The «Your topic today» result-ticket label uses the coral-red background and black Caveat lettering to distinguish it from the black selected-topic button.

Home-screen icon: opaque lemon-yellow square with a centered black studio microphone. The operating system applies rounded or adaptive masks. A safe central mark is shared by iOS 180px touch icons and Android 192/512px app icons. No tiny lettering, decorative stars or extra badges.
