# autolink: design notes (2026-12-01)

## Request
Flarum extension: keyword or phrase -> URL. Link unlinked, case-insensitive matches in discussions, opening in a new window. Config stored in table `autolink` (with prefix): keyword, link, created_at.

## Choices made by Claude (not yet confirmed by the user)
- Targets Flarum 2.x.
- Admins manage one forum-wide list (not per-user).
- Package `gautambjain/autolink` (namespace `Gautambjain\Autolink`, extension id `gautambjain-autolink`).
- Linking is done in the browser on post HTML; stored content is unchanged.
- Whole words only, every occurrence, longest phrase wins; existing links and code skipped.
- Titles, composer preview, emails and server-rendered HTML are not linked.

## Status
First version delivered as `autolink.zip` in chat. JS builds, 8 matching tests pass, PHP lints. Not yet run in a live Flarum (Packagist was unreachable): migration, API and admin UI are untested.
