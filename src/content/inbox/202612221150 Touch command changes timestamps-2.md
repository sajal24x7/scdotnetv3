---
aliases:
tags:
  - linux
  - bash
category: til
updated: 2026-12-22T11:52:57+02:00
description: Touch command changes timestamps
---
I knew that you could create new files with it quickly. But if a file already exists, touch updates its timestamps without updating the file content.

`-a` changes last access time.
`-m` changes last modified time.