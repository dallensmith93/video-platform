# AGENTS

Project-specific agent notes can go here.

# Agent Rules (No Bloat)
- Keep file count minimal. No enterprise scaffolding.
- Prefer modifying existing files over creating new ones.
- No extra frameworks that explode folders.
- Every change must keep the vertical slice runnable.
- UI must be polished (dark mode, spacing, cards, skeletons).
- Backend must support direct-to-storage upload via presigned URLs.
- Worker must produce HLS + thumbnail via ffmpeg.