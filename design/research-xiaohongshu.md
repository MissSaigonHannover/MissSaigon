# Design research – Xiaohongshu (2026-11-27)

Searched in the Xiaohongshu app on the owner's phone: 新中式网页设计, 中餐厅官网设计, 国风网页动效.
About 8 posts studied (screenshots kept locally, not in the repo – third-party images).

## What the good Chinese-aesthetic sites do

1. **留白 is composition, not emptiness.** One subject per screen, wide margins, thin hairlines.
   Tea- and teahouse sites (官网欣赏 posts) use one vertical text column and **one small red seal**
   as the only strong accent.
2. **Vertical type as structure.** Brush characters in a narrow vertical column beside the
   Latin/hanzi heading, never as a giant faded background.
3. **Quiet navigation.** The most-liked motion post (唐代壁画, 2.9k likes) uses a thin gold
   hairline with small circle markers as a chapter rail, with small serif captions.
4. **Framing devices.** Moon-gate circle (月門), lattice windows and alternating light/dark bands
   frame the subject.
5. **Ink motion is slow and single.** Ink spreads, settles and fades (墨 post), one effect at a
   time and monochrome. No particles, no bounce.

## Restaurant-specific (餐饮官网 post, 6 details)

- The menu is a decision, not a photo wall: **dish name, taste and price on one line of sight**.
- Colour split about 60 % neutral (breathing room) / 25 % text / 10 % accent for buttons / 5 % story.
- On phones, the key buttons sit **within thumb reach** (fixed bottom bar), with targets ≥ 44 px.
- Ask three things for every page: what does the guest want to know now, why trust us, what next?

## Applied

- Ink ripple on click (`js/ink-ripple.js`): slow, faint and monochrome, following point 5.
- Three redesign directions in `design/directions/` (A 留白 Paper & Seal, B 月門 Moon Gate,
  C 掛軸 Hanging Scroll), waiting for the owner's choice.
