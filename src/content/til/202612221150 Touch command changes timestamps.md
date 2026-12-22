---
title: Touch Command Changes Timestamps
slug: touch-command-changes-timestamps
created: 2026-12-22T09:50:00.000Z
updated: 2026-12-22T09:56:04.000Z
category: til
tags:
  - linux
  - bash
description: Touch command changes timestamps
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117830962256127397'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n5bipyp5lo2w'
  - 'https://www.threads.com/@sajal24x7/post/DhQglrmFS_x'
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
