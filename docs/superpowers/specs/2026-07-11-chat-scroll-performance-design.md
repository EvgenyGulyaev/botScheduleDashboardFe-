# Chat Scroll Performance Design

## Goal

Reduce repeated work while the chat message list is scrolling without changing when a visible first unread message is marked as read.

## Scope

- Limit unread-read visibility checks to once per browser animation frame.
- Cancel a pending frame when the chat view unmounts.
- Count message-filter totals in one pass over the active message list.
- Preserve the current filter labels, order, and counts.

## Design

`handleMessagesScroll` will schedule `markVisibleFirstUnreadRead` with `requestAnimationFrame`. If a frame is already queued, later scroll events in that frame do nothing. The queued frame identifier is cleared before the visibility check runs.

The unmount cleanup will cancel any queued frame and clear its identifier. No request is sent after unmount because the queued callback cannot run.

`messageFilterOptions` will derive the totals for important, media, audio, and file messages in one loop, then build the existing five option objects from those totals. The visible labels and filter behavior stay unchanged.

## Verification

- Add a focused regression test for frame-level throttling and cancellation.
- Add a regression test for the unchanged message-filter counts.
- Run the relevant tests, the complete Node test suite, and the production build.

## Out of Scope

- Changing routes, authorization, proxy screens, or existing user modifications.
- Virtualizing the message list or caching per-message template helpers.
- Fixing the pre-existing `proxy-view-source` test failure.
