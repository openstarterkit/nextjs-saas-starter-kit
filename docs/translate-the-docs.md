# Translate the docs

A translated guide is a file beside its source with the language in the name:

```
content/docs/getting-started.md      # the source
content/docs/getting-started.it.md   # the Italian version
```

Nothing else registers it. A page with no variant for the requested language is served in English with a note saying so, so translating one guide and leaving the other six is a supported state rather than a half-finished one.

## The frontmatter

Translations carry frontmatter even where their source has none, because they have to declare two things:

```yaml
---
title: Primi passi
description: Da git clone all'app che gira, in circa cinque minuti.
translated_from: getting-started.md
source_checksum: 3954fb6a1cdc
---
```

`source_checksum` is a short hash of the English file this translation was written from. You do not have to compute it: run the check below and it prints the value to paste.

## Keeping them current

Before every release:

```bash
npm run check:translations
```

It exits non-zero when the English file has changed since a translation recorded it, and prints the current checksum for each one that needs updating.

The marker is a hash of the content rather than a git revision on purpose. A commit hash only means something inside the history it was made in, so it would stop resolving the moment you clone this kit and start your own history. Hashing the file itself keeps the marker valid in any repository, and needs no git at all, which is why it also works on a source archive downloaded from a release. Line endings are normalised before hashing, so the same file gives the same checksum on Windows and on Linux.

**This is the check worth keeping.** A stale translation never breaks: it keeps rendering, keeps looking finished, and quietly becomes instructions for an older version of your product. The only way to catch it by reading is to open both files and compare, so nobody does.
