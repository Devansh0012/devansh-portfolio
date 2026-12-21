# Devansh Dubey · Portfolio redesign

**Recommendation — lead with one engineering decision.** Start with your name, your current work and a direct path to your résumé. Then show the Docxster incident in which a burst of webhooks exposed a problem with a shared queue. Give readers the option to read the write-up or try a related rate limiter. That combination of experience, explanation and working software is the strongest part of this portfolio.

[Compare the three responsive homepage concepts](preview.html) · [Desktop preview](journal.png) · [Mobile comparison](mobile.png)

Open `preview.html` directly in a browser and switch between Journal, Lab and Index. Try moving the Lab slider past ten requests. The prototype runs locally. Portfolio links open the existing site or external profiles, and the résumé opens the repository PDF. The comparison bar belongs only to the preview.

## What makes the current site feel generic

On the [homepage](https://www.devanshdubey.com/), the first screen gives the employer twice and the gateway specialty twice. It then asks visitors to pick a tour. Five cards repeat five destinations already in the header. The [experience page](https://www.devanshdubey.com/recruiter) holds the details that would actually help someone decide to keep reading.

The visual problem is repetition. Stars, a glowing name, moving outlines, spotlights, centered headings, pills and a final contact panel compete for attention. On mobile, the three stacked credentials push the work even further down. The terminal and five working demos already give the site personality. Make those easier to find and give the writing a quieter setting.

## Three homepage directions

| Study | First impression | Best use and tradeoff |
| --- | --- | --- |
| **A · Journal** | Warm paper, large serif name, short introduction, one annotated queue diagram and a few linked projects. | **Recommended for home.** It shows how you think. Because the featured story is from 2025, keep the current job and work history immediately visible. |
| **B · Lab** | Charcoal background, a live burst-size slider and a row for each shipped change. | An engineer can experiment immediately. Use this treatment on Demos. A homepage widget could draw attention away from the current role. |
| **C · Index** | A narrow identity column beside a dated work history, writing and demos. | Fastest way to compare roles. Use its structure on Experience with the Journal colors. By itself it gives less space to tell a story. |

![Journal homepage showing the queue case study and a diagram of tenant isolation](journal.png)

[Compare all three phone layouts side by side](mobile.png)

These are alternatives for review. Ship one homepage. Keep shared type, links, spacing and navigation across routes. The terminal and interactive canvases can stay dark.

## What to borrow from working engineers

| Reference | What works | Decision for this site |
| --- | --- | --- |
| [Brittany Chiang, senior frontend engineer](https://brittanychiang.com/) | A short introduction leads to dated jobs, specific contributions and selected projects. | Use dates, employer and a concrete contribution as the first line of each role. Keep the full history accessible. |
| [Jatin K Malik, principal engineer at Atlassian](https://jatinkrmalik.com/about/) | He explains his responsibility for an agent interfaces platform, then tells a personal story about how he started. | Introduce MCP through what the software lets people do. Use first person for individual contributions and “we” for the team’s decisions. |
| [Simon Brown, software architecture](https://simonbrown.je/) | C4 and Structurizr are named, linked work that a visitor can inspect immediately. | Link directly to a case study, running product or demo. Avoid “Explore” when the destination has a name. |
| [Marc Brooker, AWS systems engineer](https://brooker.co.za/blog/) | A compact description of current and past work precedes a dated archive of technical articles. | Use a compact writing index. Label a handpicked older essay as a feature and keep the actual date. |
| [Amit Patel, Red Blob Games](https://www.redblobgames.com/pathfinding/a-star/introduction.html) | The opening lets readers change endpoints and observe how a path changes. | Start a demo with a specific question and one visible control. Show what changed in words as well as color. |

## The recommended first page

1. **Header.** Use the small overlapping DD mark as Home. Show Experience, Writing, Demos, Terminal, Community and Résumé. Keep existing URLs. On phones, keep Résumé visible beside the menu button. Retain the existing accessible menu in production. The studies show all links at once for comparison.
2. **Introduction.** “I build AI gateways at Palo Alto Networks. I work on how applications find tools and sign in through the Model Context Protocol (MCP).” Put Work history, Email me and GitHub directly below. Keep the real job title. Move awards into the experience highlights.
3. **Feature.** “What happened when 60,000 webhooks arrived in under three minutes?” Show a shared queue with a blocked head, then two queues where tenant B still runs. Link to [the original article](https://www.devanshdubey.com/blog/resilient-queues) and [the rate limiter](https://www.devanshdubey.com/demos/rate-limiter). Clarify that separate queues isolate customers and a token bucket controls incoming traffic. The simulator illustrates one mechanism and does not reproduce the incident.
4. **Selected work.** Three linked rows show database pagination at Palo Alto Networks, cache accounting at Portkey and searchable scans at Docxster. Deep-link the first two to the corresponding roles once stable role anchors exist. Keep the full project list and the NASA Global Nominee distinction on Experience.
5. **Footer.** Keep the site map, email, LinkedIn, GitHub, résumé, RSS, community link and back-to-top control. Replace the generic closing pitch with a specific invitation such as “Working on MCP integrations? Email me.”

### How to write a project entry

**MCP registry pagination · Palo Alto Networks**

> The gateway used to paginate registry results in memory. I moved pagination into the database using a keyset cursor. Each query now returns a bounded page of results.

This is enough for a short entry. A longer case study should explain the constraint, alternatives, decision, costs and verification. Link to existing evidence. Avoid suggesting a measured speedup or a dedicated article unless one exists.

**Check before publishing.** The résumé and employment entry report 45% lower document processing costs. The Drive project entry attributes a 45% reduction to storage deduplication. Confirm whether these are independent measurements before featuring either. The previews omit both. The webhook count comes from the existing article. Keep team attribution and review the wording before promoting it to the homepage.

## Visual direction

- Use a warm background `#FAF8F2`, ink `#24241F`, secondary text `#635F56`, rules `#D6D1C5` and rust links `#A2371D`. Start with a Georgia or Times serif stack for editorial headings. Keep Geist for interface text and Geist Mono for dates, commands and code. The offline studies use system fonts.
- Set the homepage at a maximum of 1,000 px, with 20 px phone gutters. Keep reading text near 65 characters per line. Use a 44–76 px name, 32–44 px feature heading and 17–20 px body. Align to the left. Use whitespace and thin rules to group content.
- Keep one original illustration per feature. Give diagrams useful captions and text alternatives. Use compact lists for jobs, posts and projects. Give buttons to actions, underlined links to destinations and tags to actual filters.
- Retire decorative motion on reading pages. Preserve the letter intro as an optional replay from the footer, with its skip controls and reduced-motion behavior. This changes the current automatic first visit. If automatic playback must remain, run it once in the DD mark without obscuring content or locking scroll. Keep any star effect within the optional intro. Reserve animation elsewhere for user actions and visualizations.

## Functionality to preserve

Use this as the regression checklist for implementation. The mockups cover the homepage only.

| Surface | Redesign and acceptance checks |
| --- | --- |
| Shared layout and `/` | Keep the skip link, active navigation, mobile close by Escape and outside click, focus return, back to top, contact subjects and external links. Test the résumé from every entry point. The web snapshot links to Drive while `src/lib/site.ts` uses the local PDF. Verify the intended version at release. Keep reduced motion, analytics, Speed Insights, metadata, canonical links, robots, sitemap and RSS discovery. Check the social preview image because the layout requests a PNG and the repository contains an SVG. |
| `/recruiter` → Experience | Preserve the sticky active section index, progress count and all seven anchors. Test `#highlights`, `#experience`, `#projects`, `#skills`, `#testimonials`, `#education` and `#community`. Keep every role, technology, achievement, project link, testimonial, qualification, community metric and contact action. Compress repeated tech pills into readable lines. |
| `/engineer` → Terminal | Retain the actual console, suggestions, aliases, command history, Tab completion, Ctrl+L, virtual files, mock endpoints, project and demo filters, open commands, logs, résumé, email, 2048 and Tetris. Check keyboard focus, game exit, mobile typing and the hidden `/engineer/root` route with its return links. Keep hidden content out of primary navigation. |
| `/blog`, `/blog/[slug]`, `/rss.xml` | Use dated rows and a readable article column. Preserve categories, selectable tags, `?tag=` links, clear filters, empty state, MDX, code scrolling, heading links, reading time and progress, previous/next, return links, feed and both signup placements. Render the featured queue diagram as an accessible figure using the article’s existing flow. |
| `/demos` and each demo | Keep direct links, breadcrumbs, explanations and browser-local computation. Verify sorting choices, start and regenerate, BST insert/delete/sample/clear/traversals, and all three rate limiters with their settings, single requests, bursts and reset. Check Fourier drawing, text, image and SVG input, coefficients, speed, playback and reset. Check Ulam square, helix and Sacks views, camera, count, speed, replay and show-all. Preserve JavaScript and WebAssembly options, timing information, WebGL and responsive canvas sizing. |
| `/community`, newsletter and `/unsubscribe` | Keep the waitlist separate from blog subscriptions. Preserve workshop information, email, writing and demo links. Test both subscribe endpoints, validation, pending, error, duplicate, success and verification redirects. Keep email links and query parameters working. Opening an unsubscribe link must still lead to confirmation. Only the confirmed POST changes membership. Check invalid, missing and already-used tokens. |

## Implementation order

1. **Capture the baseline.** Record current desktop and mobile views, routes, anchors, outbound links and critical keyboard paths. Confirm résumé, cost claims and article attribution. Reuse `src/lib/site.ts`, `src/lib/data.ts` and the MDX source.
2. **Build the shared layout and homepage.** Start in `src/app/globals.css`, `layout.tsx`, `Navbar.tsx`, `Footer.tsx` and `src/app/page.tsx`. Scope light styles to reading surfaces so existing dark controls keep contrast. Move optional animation out of the initial reading path. Keep the diagram lightweight and avoid loading demo engines on home.
3. **Apply the same hierarchy to Experience and Writing.** Reuse `SectionNav`, `BlogContent`, MDX components, `ReadingProgress` and `SubscriptionForm`. Style Community and confirmation states alongside them. Keep API and data contracts intact.
4. **Finish Terminal and Demos.** Restyle their shared navigation and controls first. Reuse `TerminalMode`, `DemoHeader`, the games and existing computation. Keep the full rate limiter as the authoritative simulator. The preview slider only models an instantaneous burst from a full bucket.
5. **Verify before release.** Run lint and production build, compare routes and links to the baseline, and exercise the checklist on desktop and phone. Test keyboard only, zoom, reduced motion, contrast, focus visibility and slow loading. Use test subscriptions for email flows. Compare loading, layout shift and interaction timing against the baseline.

**Review test.** Ask a hiring manager to identify your current role, name one change you made and find the résumé. Ask an engineer to explain why tenant B keeps moving, then open the simulator or terminal. If either needs a tour prompt, revise the labels and ordering before adding decoration.

**Scope of this draft.** The references and public page snapshots informed the design. The repository is the feature inventory. The three local homepage studies were checked in Chrome at 320, 390, 768, 1024 and 1280 px for overflow, navigation targets and switching. The slider was checked below, at and above capacity. Production routes, live email flows and game behavior remain implementation checks.
