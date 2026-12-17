# 5. ui-chats attach previews draw videos with native `<video>`

Date: 2026-12-17

## Status

Accepted. Applies to the "Attach files" modal of `@webitel/ui-chats/v2`
(`packages/ui-chats/src/v2/ui/chat-composer/components/attach-preview.vue`).
The message history keeps `wt-vidstack-player` for videos that are played.

## Context

The Photo/video modal (US_30.01, Figma `13580:16105`) shows the picked files
as a grid of thumbnails before they are sent. A video tile needs its first
frame, a blur with a spinner until that frame is ready, and the duration
(AC: the operator sees what is about to go out). The tile is not played: no
controls, no sound, no fullscreen. Figma draws every tile as a still image.

ui-sdk plays videos with `wt-vidstack-player` (Vidstack), which the history
uses since #2180.

Options considered:

1. **`wt-vidstack-player` per tile.** Brings its layout, control bar,
   headline and provider loading to every tile. Its controls would have to be
   hidden again, and a grid of up to dozens of players mounts that much more
   for a still frame.
2. **Native `<video muted playsinline preload="metadata">`.** Paints the first
   frame and reports `duration` through `loadedmetadata` / `loadeddata`, with
   nothing else to hide.

## Decision

Option 2. The tile is a native `<video>` without controls; the modal reads its
duration for the chip and stops the blur on the first of `loadedmetadata` /
`loadeddata`. iOS Safari ignores `preload="metadata"`, so a 5 s fallback
(`useSafariVideoFallback`) stops the spinner when no event comes.

## Consequences

- Nothing in the modal plays a video. If the design later wants playback in
  the modal, that is the moment to switch the tile to `wt-vidstack-player`.
- The tile's look (blur, spinner, duration chip) is ui-chats CSS, not the
  player's; it does not follow player theme changes.
- Images use `wt-image`, which forwards `load` / `error` for the same blur and
  broken-file fallback.
