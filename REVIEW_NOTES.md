# TapDZ review and changes

## Changes made
- Added `skillet086@gmail.com` as the shared public support contact in `client/src/lib/siteConfig.ts`.
- Updated the homepage pricing section with an **Order the complete version** email link. It opens the visitor's email app with a prefilled subject and message.
- Updated the homepage footer and campaign-kit support link to use the same address.
- Added Express response headers for Content-Security-Policy, X-Frame-Options, Referrer-Policy, and X-Content-Type-Options.

## Existing functionality retained
The existing customer pack request form, offer publishing flow, dashboard, and English/French/Arabic language support were not intentionally changed.

## Validation
- TypeScript/TSX syntax transpilation passed for all four modified source files.
- Static assertions confirmed the new contact address and order CTA are present and the old `hello@tapdz.co` address is no longer referenced in application source.
- Full `tsc --noEmit`, tests, and production build could not be run because project dependencies are not installed in this environment and the package registry was unreachable.

## Deployment note
These changes are in the project source archive. They have not been deployed to the live Manus site. Import the updated project into Manus and publish it to make the changes visible.
