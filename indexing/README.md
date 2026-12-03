# Article indexing review

Every article with a publication date needs a current indexing receipt before a production build, including future dates. `npm run build` checks the article, builds it, then records the source and built output in `.hd-indexing-build.json`. Infra checks that record again before activation. A failure leaves the previous release serving.

The HD `growth.indexer` inventory and `scripts/check-article-indexing.mjs --manifest` use the same fingerprints. They bind each catalogue entry, article body, referenced local artwork and shared rendering/configuration files. The shared fingerprint includes fonts, brand assets and package configuration. Changes require fresh evidence for affected articles.

`receipts.json` holds the reviewed `hd-indexer` receipts. A ready receipt matches the canonical URL and both fingerprints, includes the seven-field growth brief, and supplies evidence for technical, semantic, visual, source and discovery checks. Only the source check can be inapplicable, with a reason. The receipt does not grant publication authority or establish that Google indexed the page.

`baseline.json` preserves explicitly verified pages already public when the guard was introduced. Each entry records the exact fingerprints, observed time, source revision and evidence. A past date alone cannot create a baseline. A future article cannot use one. Removing, undating or postponing a previously public entry is blocked until its authorised retirement or migration is recorded and the baseline amended. The validator pins the baseline file SHA-256, and infra pins the validator. Amending the baseline therefore requires a separate reviewed infra policy update; a release cannot add its own grandfathered article. Baseline preservation is not a new quality review; the existing catalogue audit remains separate.

`npm run dev` keeps normal preview behaviour. `ARTICLE_PREVIEW=true npm run build` bakes the preview setting into Next’s build configuration and produces a preview record that production refuses. Unsetting the environment flag and resealing cannot remove that hold. Infra release builds also reject the preview flag. Do not copy a preview record into a release.

The release artifact includes this directory and the source files. The seal checks `.next` files, excluding its disposable cache. It catches source, review and output changes after the build. This is a workflow and consistency check within HD's trusted Git/build/release permissions, not a signature against a malicious authorised publisher.

Infra pins the reviewed validator's SHA-256 in Orchestra's `pre_activate_cmd`. A validator change needs the matching pin in `hyperdrift-infra/group_vars/apps.yml`; article and receipt changes do not. Activate that policy with the existing `make release-helper` procedure. Until it is installed, host activation is not protected by the new guard.

Verification: `npm run test:indexing`. After building: `node scripts/check-article-indexing.mjs --verify-build`.
