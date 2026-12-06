---
title: "Volumes in Kubernetes"
slug: "volumes-in-kubernetes"
created: 2026-12-06T15:19:00+02:00
updated: 2026-12-06T16:07:55+02:00
category: til
tags: ["k8s", "storage"]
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