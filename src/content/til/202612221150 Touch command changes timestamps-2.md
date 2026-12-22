---
title: "Touch Command Changes Timestamps-2"
slug: "touch-command-changes-timestamps-2"
created: 2026-12-22T11:50:00+02:00
updated: 2026-12-22T11:52:57+02:00
category: til
tags: ["linux", "bash"]
description: Touch command changes timestamps
---
I knew that you could create new files with it quickly. But if a file already exists, touch updates its timestamps without updating the file content.

`-a` changes last access time.
`-m` changes last modified time.