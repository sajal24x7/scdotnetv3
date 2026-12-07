---
title: "Persistent Volume Claims in Kubernetes"
slug: "persistent-volume-claims-in-kubernetes"
created: 2026-12-06T15:47:00+02:00
updated: 2026-12-07T22:24:01+02:00
category: til
tags: ["k8s", "storage"]
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117741248547981120'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n3znswfvsh2f'
  - 'https://www.threads.com/@sajal24x7/post/Dgntk2oCaUV'
---
They are like [pod](/til/pods) definition files, which allow to use the storage configured as [persistent volumes](/til/persistent-volumes) in [Kubernetes](/til/kubernetes).

An admin creates PVs and a user creates PVCs to use the storage.

PVCs have `apiVersion: v1` and `kind: PersistentVolumeClaim`

## Sample PVC

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: myclaim
spec:
  accessModes:
    - ReadWriteOnce
  volumeMode: Filesystem
  resources:
    requests:
      storage: 8Gi
  storageClassName: slow
  selector:
    matchLabels:
      release: "stable"
    matchExpressions:
      - {key: environment, operator: In, values: [dev]}
```

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: local-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 500Mi
  storageClassName: local-path
```