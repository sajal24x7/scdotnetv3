---
title: Persistent Volumes
slug: persistent-volumes
created: 2026-12-06T13:44:00.000Z
updated: 2026-12-06T14:14:42.000Z
category: til
tags:
  - k8s
  - storage
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117741247860834092'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n3znsmb35m23'
  - 'https://www.threads.com/@sajal24x7/post/DgntjkKCfKa'
---
Instead of having to configure and manage [volumes](/til/volumes-in-kubernetes) on [pod](/til/pods) level, admins provision storage in form of persistent volumes. Their lifecycle is independent of any individual pod that uses the volumes. 

## Sample PV

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv0003
spec:
  capacity:
    storage: 5Gi
  volumeMode: Filesystem
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Recycle
  storageClassName: slow
  mountOptions:
    - hard
    - nfsvers=4.1
  nfs:
    path: /tmp
    server: 172.17.0.2
```

### Using hostPath

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-log
spec:
  capacity:
    storage: 100Mi
  volumeMode: Filesystem
  accessModes:
    - ReadWriteMany
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /pv/log
```
