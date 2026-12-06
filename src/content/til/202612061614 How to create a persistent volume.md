---
title: "How to Create a Persistent Volume"
slug: "how-to-create-a-persistent-volume"
created: 2026-12-06T16:14:00+02:00
updated: 2026-12-06T16:15:40+02:00
category: til
tags: ["k8s", "storage"]
---
To create a [persistent volume](/til/persistent-volumes):
1. Create a sample manifest file
2. Use `kubectl apply -f <filename>` to create it.

You can also use imperative commands to create it. 