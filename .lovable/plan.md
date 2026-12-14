# Mudaheranwa discovery, creation and profile upgrade

## Map discovery and performance
- Load only memories in the visible map area and group them into zoom-aware database clusters, so large collections do not require downloading every row.
- Add numbered cluster markers, cluster zoom-in, current-location discovery and debounced viewport refreshes.
- Keep Explore view-only; retain adding exclusively in Creator Studio.
- Replace the growing popup with a fixed-size, scrollable place viewer containing testimony/history, photos, videos, audio, documents and related memories.
- Fix contributor-map zoom behaviour so zooming never opens or expands the contribution popup.
- Add lazy media loading and a reduced-data loading path for slow connections.

## Creation and stories
- Accept photos, videos, audio and documents on geographical memories, including a place name for related history.
- Add and display reel descriptions from Creator Studio, with expandable text and full media rendering on story pages.

## Profile and account access
- Match the supplied Instagram-style profile structure while retaining the charcoal/gold memorial design.
- Make the profile header scroll normally instead of sticking; keep only relevant profile tools and post grids.
- Keep Creator Studio, settings, about, sign-in/sign-up and sign-out in the profile menu; account links belong at the menu bottom.
- Let the bottom-right profile tab open the profile even when signed out.

## Welcome details and privacy
- Add telephone, connection to the genocide, age and current location to sign-up and profile settings.
- Include survivor, persecuted person, family/descendant, witness, rescuer, returnee, RPF demobilised, researcher, educator, journalist, memorial worker, community leader, healing professional, explorer and other/prefer-not-to-say choices.
- Store these answers in a private owner-only account-details area; do not display them publicly.
- Correct email sign-up so it asks for confirmation instead of treating an unconfirmed account as signed in; support the same welcome details after social sign-in.

## Verification
- Regenerate database types, run focused rule tests and type/build checks.
- Exercise profile/menu, sign-up validation, reel descriptions and memory attachments in the preview.
- Google Maps interaction remains subject to the sandbox restriction; report any map behaviour that needs preview confirmation.

## Technical notes
- Add a security-definer, bounded map-cluster query that exposes only approved memories plus the signed-in user's own visible memories.
- Add a private account-details table with row-level security and signup-trigger integration.
- Keep all existing verified-badge protections and the existing Explore/Reels/Profile navigation.
