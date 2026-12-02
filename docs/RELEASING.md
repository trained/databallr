# Releasing Sideline

Sideline follows [Semantic Versioning](https://semver.org/):

- **MAJOR** — breaking changes or a new extension identity
- **MINOR** — new user-facing features
- **PATCH** — fixes and small improvements

The release tag is the source of truth for the package version. It must match
`manifest.json`; the release workflow refuses to publish a mismatched tag.

## Checklist

1. Start from a clean `main` branch and pull the latest changes.
2. Update `version` in both `manifest.json` and `package.json`.
3. Add the release notes to `CHANGELOG.md` under the new version and date.
4. Rebuild the committed bundles:

   ```bash
   npm ci
   npm run build
   ```

5. Load the unpacked extension and smoke-test the side panel, Settings and a live
   game. Confirm the Settings header shows the new version.
6. Commit the version, changelog and rebuilt bundles.
7. Create and push the matching tag:

   ```bash
   git tag v2.7.0
   git push origin v2.7.0
   ```

8. The **Release** GitHub Actions workflow verifies the tag, builds the extension
   and attaches `espn-sideline-<version>.zip` to the GitHub Release.
9. Upload that ZIP to the Chrome Web Store (and Edge Add-ons, if applicable),
   then submit it for review. Chrome updates installed copies automatically after
   the store publishes the new version.

## Store updates

- Do not add a custom `update_url` to the manifest. The Chrome Web Store manages
  updates for store-installed copies.
- Unpacked installs do not update themselves. Pull the repository and click
  **Reload** on `chrome://extensions`.
- Keep the package version increasing. The store rejects a ZIP that reuses the
  version already in the listing.
- Review time is outside the release workflow; a successful GitHub Release does
  not mean the store update is live yet.
