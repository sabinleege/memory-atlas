# Architecture
- Use Google Maps JavaScript with the connected public browser key; load it after mount using its initialization callback. Why: maps must remain SSR-safe and credentials must stay correctly scoped.
- Bottom bar holds Explore Map, Reels and Profile; the side menu exists only on the Profile page. Why: Instagram-style layout the user asked for.
- The Explore map is view-only (MapView without `editable`); adding to the map and uploading happen only in Creator Studio (/studio). Why: explorer vs creator separation.
- Verified badges come from `contributions.verified`, guarded by a DB trigger so only moderators/admins can change it. Why: owners must not self-verify.
- Store reels as video-backed contributions without coordinates. Why: reuse existing ownership and media persistence rather than duplicate story storage.