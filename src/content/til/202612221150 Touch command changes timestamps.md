---
title: "Touch Command Changes Timestamps"
slug: "touch-command-changes-timestamps"
created: 2026-12-22T11:50:00+02:00
updated: 2026-12-22T11:56:04+02:00
category: til
tags: ["linux", "bash"]
description: Touch command changes timestamps
---
I knew that you could create new files with it quickly. But if a file already exists, touch updates its timestamps without updating the file content.

`-a` changes last access time.
`-m` changes last modified time.
`-d` accepts a date string instead of using the current time.
`-c` to update timestamp only if file exists. Does not create a new file if file does not exist.

To copy time stamp from source file, to destination:

```bash 
touch -r <source> <destination> 
```