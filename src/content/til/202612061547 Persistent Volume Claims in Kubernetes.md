---
title: "Persistent Volume Claims in Kubernetes"
slug: "persistent-volume-claims-in-kubernetes"
created: 2026-12-06T15:47:00+02:00
updated: 2026-12-06T16:22:08+02:00
category: til
tags: ["k8s", "storage"]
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