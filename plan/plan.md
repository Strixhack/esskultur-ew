# Esskultur EW — Content Gap Closure, Seasonal Promo & Festival Theme System

The new website gets its final content gaps from the original site filled (including the Christmas-party promo strip), a layout fix for the oversized empty space after the manifesto section, and — in a later phase — a seasonal theme system that dresses the whole site for four festivals: Christmas, New Year's Eve, Easter and Oktoberfest.

## Who it's for
- Prospective catering clients (companies, universities, event organizers) who should see the same offers and seasonal promotions they know from the original site
- The Esskultur EW team, who want seasonal marketing moments (Christmas bookings etc.) visible on the site without rebuilding it every time

## Core features and experience
- **Spacing fix**: the too-large empty gap between the manifesto section and the following section on the homepage is reduced so the page flows tightly
- **Weihnachtsfeier promo strip**: the "Weihnachtsfeier 2026? Noch 6 Termine frei." banner from the original site, shown as on the old site, linking into the quote form ("Termin sichern")
- **Reference mention**: "Cooked for / Gekocht für: Hochschule Eberswalde (HNEE-Sommerfest, 400 Gäste)" appears as a trust element
- **Seasonal theme system (later phase)**: four festival themes — Christmas, New Year's Eve, Easter, Oktoberfest. Each theme adjusts the site's accent mood (colors, small decorative touches, seasonal promo text) while the layout, pages and content stay identical. Themes activate automatically in their festival window and can be overridden manually from the admin dashboard
- No new invented content: all copy comes from the original site or the client

## User flow
1. Visitor lands on the homepage and scrolls smoothly from hero through manifesto into the services index — no jarring empty stretch
2. In the Christmas season the visitor sees the "Weihnachtsfeier 2026 — noch 6 Termine frei" strip and taps it to open the quote form with the Christmas-party occasion
3. In later phases: during each festival window the site automatically wears the matching seasonal theme; the team can also pick a theme manually in the dashboard

## UI/UX feel
- Current premium dark design with plant-green accents stays untouched
- The promo strip matches the existing design language (bold display type, green accent, marquee-compatible)
- Seasonal themes are tasteful overlays: accent color shift, subtle decorative element (e.g. snow, confetti, pretzel/egg motifs as graphic accents — no cartoon clip-art), and the festival promo line

## Implementation phases
- **Phase 1 (built now)**: reduce the manifesto gap; add the Weihnachtsfeier-2026 promo strip and the HNEE reference; final regression check of the whole site
- **Phase 2 (later)**: the four seasonal themes (Christmas, New Year's Eve, Easter, Oktoberfest) with automatic date-window activation plus a manual theme switcher in the admin dashboard
- **Phase 3 (later)**: seasonal content presets (per-festival promo texts and menu highlights managed from the dashboard) and optional automatic activation rules review

## Assumptions
- The homepage keeps its current structure; only the manifesto spacing is tightened and the promo strip is added — no price slider is added (the /bestellen configurator covers live estimates)
- The promo strip text is taken verbatim from the original site ("Weihnachtsfeier 2026? Noch 6 Termine frei.") with an English equivalent, and tapping it opens the quote form pre-set to "Weihnachtsfeier"
- The HNEE reference is factual client-provided content from the original site and is safe to show
- The four festivals and their identity (Christmas, New Year's Eve, Easter, Oktoberfest) are fixed per the client; exact date windows and each theme's look are decided in Phase 2 with the client
- Phase 1 ships without seasonal theming; the theme system is Phase 2
- Admin dashboard theme control will not require new accounts or roles — it extends the existing dashboard
