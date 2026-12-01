---
title: "How to Create Custom Resources in Kubernetes"
slug: "how-to-create-custom-resources-in-kubernetes"
created: 2026-12-01T20:19:00+02:00
updated: 2026-12-01T20:26:02+02:00
category: til
tags: ["k8s"]
description: Extend Kubernetes API with CRDs
---
To create [custom resources](/til/custom-resources-in-kubernetes):

1. Create a CRD.
2. Apply using `kubectl apply -f`
3. You can check existing CRDs using `kubectl get crd`
4. Create a new resource file.

```yaml
apiVersion: "stable.example.com/v1"
kind: CronTab
metadata:
  name: my-new-cron-object
spec:
  cronSpec: "* * * * */5"
  image: my-awesome-cron-image
```

5. Apply using `kubectl apply -f`
6. Then you can get that custom resource using `kubectl get <resourcename>`

So, if you did not create the CRD yourself, you can do this:
1. Get the crd, example:  `kubectl get crd globals.traffic.controller -o yaml`
2. Create the resource file:

```yaml
apiVersion: traffic.controller/v1
kind: Global
metadata:
  name: datacenter
spec:
  dataField: 2
  access: true
```

3. And then apply