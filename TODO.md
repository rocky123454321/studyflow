# TODO

## Completed
- [ ] Identified crash source: expo-router calls `React.use` on web; current runtime reports `use` is not a function.

## Next steps
- [x] Update `expo-router` to a compatible version for React 19 (upgrade in package.json).

- [ ] Run `npm install` to update package-lock.
- [ ] Restart `expo start --web` and verify error is resolved.

