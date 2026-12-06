---
title: "How to Create and Use a PVC in Kubernetes"
slug: "how-to-create-and-use-a-pvc-in-kubernetes"
created: 2026-12-06T16:15:00+02:00
updated: 2026-12-06T16:23:57+02:00
category: til
tags: ["k8s", "storage"]
---
To create a [PVC](/til/persistent-volume-claims-in-kubernetes) to use [PV](/til/persistent-volumes)
1. Create a manifest file

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-log-1
spec:
  accessModes:
    - ReadWriteOnce
  volumeMode: Filesystem
  resources:
    requests:
      storage: 50Mi
```

2. Use `kubectl apply -f <filename>`
3. After the PVC is bound, we can use it in a pod, like so:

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
    persistentVolumeClaim:
      claimName: claim-log-1
```