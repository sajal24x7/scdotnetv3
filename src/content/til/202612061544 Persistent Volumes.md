---
title: "Persistent Volumes"
slug: "persistent-volumes"
created: 2026-12-06T15:44:00+02:00
updated: 2026-12-06T16:14:42+02:00
category: til
tags: ["k8s", "storage"]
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