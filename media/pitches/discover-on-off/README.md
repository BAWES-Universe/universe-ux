# Discover in Share

**[Area H · #61](https://github.com/BAWES-Universe/universe-ux/issues/61) / Artifact page → Share / Design proposal · 16 Dec 2026**

Sara sent *Summer meetup 2026* to a few friends. Anyone with the link can open the published page. Now she wants people who never received it to find it. She has also edited the page since publishing.

**Recommendation** · Keep **Who can open it** as it is. Put **Discover** below the link and publishing controls. The switch records Sara’s choice. The status says whether people can find this version. Only **On Discover** means they can.

> **Turning this on makes your link-only page discoverable.** Anyone can find it without the link once it passes an automatic check.

## Phone

| Before · Share | After · Off | After · On Discover |
| --- | --- | --- |
| ![Share offers Just you or Anyone with the link and shows unpublished edits](before-p-en.webp) | ![Off with the link-only consequence beside the switch](off-p-en.webp) | ![On Discover with the original Copy link action still available](listed-p-en.webp) |

| 1 · Ask before widening visibility | 2 · On, still checking |
| --- | --- |
| ![Confirm the published page or cancel without changing Discover](confirm-p-en.webp) | ![The switch is On while the page is still absent from Discover](checking-p-en.webp) |

## Desktop

| Before · Share in the artifact window | After · Off with the same link |
| --- | --- |
| ![Desktop before with published link and a newer draft](before-d-en.webp) | ![Desktop Share with Discover Off below the existing actions](off-d-en.webp) |

| Confirm | Checking | On Discover |
| --- | --- | --- |
| ![Desktop confirmation with page and publication time](confirm-d-en.webp) | ![Desktop automatic check in progress](checking-d-en.webp) | ![Desktop listing after the check](listed-d-en.webp) |

**Before · BUILT RENDER** · The four [10 Dec reference frames](https://github.com/BAWES-Universe/universe-ux/tree/770d5dc9f2ce25731085e18c69a525eeb4ce2523/pitches/2026-12-10-library-discover/discover) are resized exports of #61’s `b2-share` pictures, with the desktop cropped around the window. Current production was not captured. **After · MOCK** · The same fictional page in an owner session outside the original chat. Phone frames show the full viewport. No live controls.

### Open a full-size frame

| Step | Phone | Desktop | الهاتف | الكمبيوتر |
| --- | --- | --- | --- | --- |
| Before | [English](before-p-en.webp) | [English](before-d-en.webp) | [قبل](before-p-ar.webp) | [قبل](before-d-ar.webp) |
| Off | [English](off-p-en.webp) | [English](off-d-en.webp) | [متوقف](off-p-ar.webp) | [متوقف](off-d-ar.webp) |
| Confirm On | [English](confirm-p-en.webp) | [English](confirm-d-en.webp) | [تأكيد التشغيل](confirm-p-ar.webp) | [تأكيد التشغيل](confirm-d-ar.webp) |
| Checking | [English](checking-p-en.webp) | [English](checking-d-en.webp) | [جارٍ الفحص](checking-p-ar.webp) | [جارٍ الفحص](checking-d-ar.webp) |
| On Discover | [English](listed-p-en.webp) | [English](listed-d-en.webp) | [تظهر في Discover](listed-p-ar.webp) | [تظهر في Discover](listed-d-ar.webp) |

[الحالات والنصوص بالعربية](board-ar.webp) · [إيقاف الظهور وإعادة النشر](return-ar.webp)

## What Sara agrees to

1. **Off.** Remove “Not listed anywhere” from the link option. That row can always say “No sign-in needed.” Only show “Link only” when an open, published link and Discover Off are both confirmed.
2. **Turn on Discover?** Show the published page name and time. “This page is link-only. Turning on Discover lets anyone find it without the link once it passes an automatic check.” Explain what stays private and what happens at the next publish. **Cancel**, Back and Escape return to Off. Only **Turn on Discover** records the choice.
3. **Read the result.** Keep the switch at its last confirmed value while saving. Announce “Turning on Discover…” or “Turning off Discover…” and prevent a second tap. Use the returned state straight away. A previous check or hold can determine the answer immediately.
4. **Turn off.** One tap withdraws the choice and removes any listing. Keep this available while checking and even when the page is ineligible. After confirmation from Orbit, show “Off Discover · Your link still works” only if the same published link still works. Off leaves the audience and publication untouched. Someone who already has the link can still share it.

Keep the owner’s current status visible under the page title when Share is closed. Selecting it opens Share. Leave the existing chat audience, device Share, Copy link, Publish, Publish changes and Unpublish available wherever applicable. A viewer never sees owner controls, check reasons or draft details.

## Status and wording

![Six states with examples of unavailable listings](board-en.webp)

| Orbit state | Switch | Owner sees |
| --- | --- | --- |
| `off` | Off | **Link only** for a published link, followed by the disclosure above. For other audiences use the eligibility text below. |
| `checking` | On | **Checking** · This page is off Discover while we check it. Anyone with the link can still open it. |
| `on_discover` | On | **On Discover** · Anyone can find this page without the link. Turn off Discover to remove the listing and keep the link working. |
| `needs_changes` | On | **Needs changes** · “It did not open when we tried. Fix it and publish a new version.” Example for `does_not_load`. |
| `cant_verify` | On | **Can’t verify yet** · “We could not finish checking it.” For `check_unavailable`, add “This page is off Discover for now.” |
| `not_listed` | On | **Not listed** · Show the reason below. Keep Off available. |

Use Orbit’s [fixed English or Arabic reason](https://github.com/BAWES-Universe/workadventure-universe-admin/blob/da38bae3cda483ad0dd8c6a2c3351f0f843ffc4f/lib/discover-reasons.ts) for each actual code. The examples above do not apply to other reasons. A hold may persist across versions. Never promise a pass or offer a manual submission. Separate reporting, appeals, shelf selection and picture editing from this switch.

| Why the page is off Discover | Text under “Not listed” |
| --- | --- |
| `unpublished` | It is not published, so it is not on Discover. Discover is still on. |
| `access_narrowed` | It is not open to everyone any more, so it is not on Discover. |
| `unavailable` | It is not available, so it is not on Discover. |
| No reason supplied | This page isn’t on Discover. We don’t have a reason yet. |

## When the page changes

![Compact owner status, confirmation after Off and the two publishing prompts](return-en.webp)

- **Just you or chat only, Off.** “To use Discover, first choose ‘Anyone with the link’.” Keep On unavailable. Never widen access through Discover.
- **No published version, Off.** “Publish this page for anyone with the link first.” Keep the existing publication action separate.
- **Draft edits.** Leave the listing alone. The example has a distinct published snapshot. Only say “Your unpublished changes stay private” for content known to be separate. For the older live-edit mode, explain that edits go live. Never substitute a private draft title or image. If the public title is uncertain, use “Published page” and its confirmed time. The older-version title question [D11](https://github.com/BAWES-Universe/universe-ux/issues/61#issuecomment-7601232906) remains separate.
- **Publish changes while listed.** “Anyone with the link will see the new page. It leaves Discover as soon as you publish and returns automatically if the new version passes the check.” After publishing, refresh the status for that version. A failed replacement stays off. When already absent, omit the claim that it leaves now.
- **Publish again or restore link access while still On.** Warn before the existing action completes. “Discover is still on. If the page passes the check, anyone can find it without the link. To keep it link-only, cancel and turn off Discover.” Unpublishing or narrowing access immediately ends any promise that the old link works.

## What the owner can trust

[Game Share](https://github.com/BAWES-Universe/workadventure-universe/blob/a0d61267514ee611d5eab497707ce92df32efaea/play/src/front/Components/Cowebsites/ArtifactCowebsiteComponent.svelte#L1869-L2083) and [publication state](https://github.com/BAWES-Universe/workadventure-universe/blob/a0d61267514ee611d5eab497707ce92df32efaea/play/src/front/Artifacts/publishState.ts) determine who can open the page and what is live. [Orbit’s artifact service](https://github.com/BAWES-Universe/workadventure-universe-admin/blob/da38bae3cda483ad0dd8c6a2c3351f0f843ffc4f/lib/artifact-service.ts) and [Discover state](https://github.com/BAWES-Universe/workadventure-universe-admin/blob/da38bae3cda483ad0dd8c6a2c3351f0f843ffc4f/lib/discover.ts) determine listing. The following describes the proposed UI contract only.

- The Game server supplies the verified owner identity. `POST /api/artifacts/:id/discover/status` with `{ viewer }` can reconcile a listing. Opening Share never changes the owner’s choice. `POST /api/artifacts/:id/discover` with `{ viewer, on }` records a confirmed change. Omit shelf edits.
- Read `discover.on` for the switch and `discover.state` for the status. Match the current owner, artifact and published version and discard stale replies. A null version is valid when Off or ineligible. If a reply conflicts with the latest publication or says On with an off listing, refresh before claiming an outcome. Reconfirm if the publication changes under the prompt.
- Start with “Getting Discover status…” and no assumed choice. On a read failure show “Couldn’t get Discover status.” On an uncertain write show “Couldn’t confirm the change.” For an uncertain removal say “Couldn’t confirm removal. This page may still be on Discover.” **Check status** reads again without repeating a write. Keep ordinary sharing available.
- Keep the full disclosure next to the switch, with a text label and icon for each state. Let long text scroll inside Share. Return focus to the switch on cancel, announce status updates and keep movement keys in the dialog while it has focus. Mirror controls for Arabic. These are interaction requirements for a future implementation.

## What other products show

| Public reference | What the person sees | Decision for Universe |
| --- | --- | --- |
| [Vercel · Sharing deployments](https://vercel.com/docs/deployments/sharing-deployments) | The Share dialog names the audience. With deployment protection, “Anyone with the link” creates a shareable link. | Keep the link audience explicit. Finding a page without a link is a separate decision. |
| [Lovable · Publish](https://docs.lovable.dev/features/publish) | A visibility row below the URL shows the current audience. Changes in the picker take effect on Publish or Publish changes. | Show the current audience before acting and name the committing action. Discover should never publish the draft. |
| [Orca · Artifacts Share](https://share.orca.dev/) | The viewer disclosure says who can open the link and whether sign-in is required. “Delete link” removes the link. | Keep the plain-language disclosure. Off removes only the Discover listing, so tell Sara her published link survives. |

These examples cover access and publication. None of the cited surfaces establishes an equivalent automatic directory listing.

## Open questions for Khalid

1. **Separate switch or third audience option?** I recommend the separate switch shown here. A link can keep working while a check delays the listing. The original [#61 D6](https://github.com/BAWES-Universe/universe-ux/issues/61) puts Discover alongside access choices.
2. **Confirm On only, or Off too?** I recommend confirming On and making Off one tap with a clear result. The original D16 picture also confirms removal. Turning it back on may require a new check.
3. **What should happen after unpublishing or narrowing access?** I recommend retaining Orbit’s saved choice and warning again before an action can restore discoverability, as drawn above. Requiring fresh opt-in would change that behavior and needs separate agreement.
