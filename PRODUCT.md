<!-- impeccable:product-schema 1 -->
# E-Skwela (E-School): installation website

## Platform
web

## Stack
Plain static HTML, CSS and vanilla JavaScript. No build step, no external CDNs or trackers. Text lives in `i18n/en.json` and `i18n/tl.json`; data in `data/*.json`. Deployed on Vercel from `main`.

## Users
Primary: school heads (principals, deans), registrars and the school's IT person deciding whether to install E-Skwela (confirmed by the owner, 2026-11-30). Secondary: teachers who want less paperwork. Many are in public and rural Philippine schools with older computers and unreliable internet, reading on phones as often as desktops.

## Product Purpose
E-Skwela is free, open-source school management software that does a school's clerical work: enrollment, attendance, grades, report cards and official DepEd forms. It runs on a computer the school already owns, on the school network without internet, or online for parents at home. This website explains it and gets it installed.

## Positioning
Big paid platforms (Canva, LMSs, Google Classroom) don't do teachers' paperwork; E-Skwela does, for free, offline-capable.

## Operating Context
Visitors arrive from shared links (Facebook groups, DepEd group chats). Many are not technical. Bilingual English/Tagalog.

## Capabilities and Constraints
- Install paths: Windows installer (being finished), one-line Linux/Mac script, web host.
- Modes: Offline (LAN) or Online, chosen inside the installer.
- No paid version. Not affiliated with DepEd.
- Real screenshots not yet available; installer download not yet released.

## Brand Commitments
- Brand: **E-Skwela** is the name and leads everywhere; "E-School" is only the English gloss, shown smaller beside it (owner, 2026-11-30). Renamed from SmartSchool.
- Light mode only (owner's earlier decision).
- No AI-slop look: no gradients, glass, generic SaaS cards, emoji icons.

## Evidence on Hand
Problem statements with sources in `data/evidence.json` and `data/stats.json` (some still TODO). No testimonials or customer counts; do not invent any.

## Product Principles
Plain language in the voice of a school office. Show, don't hype. Respect data privacy of minors.

## Accessibility & Inclusion
WCAG AA, keyboard use, works on low-end phones and slow connections, Tagalog parity.
