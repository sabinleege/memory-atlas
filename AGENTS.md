# Architecture
- Use Google Maps JavaScript with the connected public browser key; load it after mount using its initialization callback. Why: maps must remain SSR-safe and credentials must stay correctly scoped.
- Keep Maps and Reels as the two main experiences; authentication and individual testimony pages support those experiences. Why: avoid reintroducing unrelated feature screens.
- Store reels as video-backed contributions without coordinates. Why: reuse existing ownership and media persistence rather than duplicate story storage.