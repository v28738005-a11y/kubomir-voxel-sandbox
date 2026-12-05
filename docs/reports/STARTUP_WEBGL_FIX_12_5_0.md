# Kubomir v12.5.0 — startup and WebGL reliability patch

## What changed

- Reduced initial WebGL framebuffer pressure: antialiasing is disabled for the voxel renderer, the renderer no longer requests a high-performance GPU unconditionally, and device-memory-aware pixel-ratio caps are applied at startup and during quality changes.
- Replaced the old 5×5 meshed-chunk startup gate with a smaller, explicit 3×3 generated spawn-neighborhood gate. The central spawn chunk must also have its mesh built before Play is enabled.
- Reduced the temporary startup streaming radius, then rebuilds the streaming order after readiness so normal render-distance streaming resumes during gameplay.
- Added a visible 0/9 chunk progress label and a read-only `KubomirStartupAudit.snapshot()` diagnostic for browser smoke tests.
- Added a guard to prevent entering gameplay before the spawn area is ready. WebGL context-loss events are stored in the local diagnostic log.

## Validation

The automated regression suite checks the startup gate, renderer budget and progress UI. The hosted browser smoke test must still be used to validate real gameplay on a browser/GPU that supports stable WebGL. A browser automation environment that loses WebGL context cannot prove the game is playable on the user's device.
