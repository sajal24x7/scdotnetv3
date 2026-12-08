---
title: Storage Classes in Kubernetes
slug: storage-classes-in-kubernetes
created: 2026-12-07T20:05:00.000Z
updated: 2026-12-07T20:33:09.000Z
category: til
tags:
  - k8s
  - storage
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117748768481225689'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n44yolkx5o2t'
  - 'https://www.threads.com/@sajal24x7/post/DgrIbyijmca'
---
Storage Classes provide a way for admins to specify what classes of storage they offer. Like the different IOPS based tiers we have in on-premise setups.

So now, instead of manually defining a [PV](/til/persistent-volumes), it gets automatically created. In the [PVC](/til/persistent-volume-claims-in-kubernetes), we mention what storage class (using `storageClassName`) to use, and then the PV is created when a [pod](/til/pods) is created.

There are different types of storage classes available like from AWS, Azure, NFS, etc. These go in `provisioner` field and different options for them go under the `parameters` field.

With `volumeBindingMode: WaitForFirstConsumer`, a pod needs to be created otherwise the PVC will remain in `Pending` state.
## Sample definition file

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: low-latency
  annotations:
    storageclass.kubernetes.io/is-default-class: "false"
provisioner: csi-driver.example-vendor.example
reclaimPolicy: Retain # default value is Delete
allowVolumeExpansion: true
mountOptions:
  - discard # this might enable UNMAP / TRIM at the block storage layer
volumeBindingMode: WaitForFirstConsumer
parameters:
  guaranteedReadWriteLatency: "true" # provider-specific

```


```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: delayed-volume-sc
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer
```
