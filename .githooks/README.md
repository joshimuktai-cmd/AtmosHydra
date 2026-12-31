# Git hooks

Versioned hooks for this repo. Git does not pick these up on its own — each
clone has to opt in, once:

```
git config core.hooksPath .githooks
```

That is local config, not something a commit can set for you, which is why this
file exists rather than the hooks just working.

## commit-msg

Refuses a commit that changes `design/electra-sld/app.js` unless the message
carries a `Review findings:` line.

`design/electra-sld/REVIEW-AUDIT.md` makes concrete claims about that build —
control names, menu locations, counts. Those claims go stale silently: a "match
live" change can undo a review fix with nobody deciding to. Finding 6 took a
month to surface and the reasoning had to be reconstructed afterwards. The
reason is cheap to write down while you still know it.

A commit that touches no finding says so:

```
Review findings: none
```

That is a record, not a formality — it says the question was asked.

**Scope.** It fires on one file, deliberately. Every other commit in this repo,
this folder's other builds included, is unaffected.

**Bypassing.** `git commit --no-verify` skips it, as it skips any hook. A merge,
revert, `fixup!` or `squash!` message is skipped automatically, since nobody
wrote it by hand.
