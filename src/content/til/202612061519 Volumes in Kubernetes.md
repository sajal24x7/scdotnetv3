---
title: Volumes in Kubernetes
slug: volumes-in-kubernetes
created: 2026-12-06T13:19:00.000Z
updated: 2026-12-06T14:07:55.000Z
category: til
tags:
  - k8s
  - storage
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117741247101258853'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n3znsbpemp2t'
  - 'https://www.threads.com/@sajal24x7/post/DgntiNyCQY6'
---
Volumes in [Kubernetes](/til/kubernetes) allow a way for containers in [pods](/til/pods) to access and share data via the filesystem. This solves the problem of [storage in containers](/til/how-storage-works-in-docker), that is : 

1. Data becomes persistent.
2. If multiple containers are running in a pod and need to share data, volumes allow that.

Volumes are created using `spec.volumes` and mounted in pod using `spec.containers.volumeMounts`.

## Sample

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: webapp
spec:
  containers:
  - name: event-simulator
    image: kodekloud/event-simulator
    env:
    - name: LOG_HANDLERS
      value: file
    volumeMounts:
    - mountPath: /log
      name: log-volume

  volumes:
  - name: log-volume
    hostPath:
      # directory location on host
      path: /var/log/webapp
      # this field is optional
      type: Directory
```
