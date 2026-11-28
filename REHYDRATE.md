# Rehydrating this working copy

On 2026-11-28 the local copy of `photo_selector` was archived to this branch (`wip/2026-11-28-cleanup`) and deleted from the Mac. The branch was cut from `main` at `01e564f18c8d` and holds, in addition to the tracked files, everything that was uncommitted and the git-ignored files that cannot be regenerated (plans, reports, outputs, PDFs, data).

To get the working copy back: clone, `git switch wip/2026-11-28-cleanup`, restore the secrets listed below from `~/dev/_salvage/photo_selector/`, then rebuild what is listed as regenerable.
