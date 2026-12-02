---
title: Custom Resources in Kubernetes
slug: custom-resources-in-kubernetes
created: 2026-12-01T18:10:00.000Z
updated: 2026-12-01T18:26:28.000Z
category: til
tags:
  - k8s
description: Custom resources in Kubernetes
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117717330423951248'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n3ozwa6hag2j'
  - 'https://www.threads.com/@sajal24x7/post/Dgc1d5qFqSJ'
---
Custom Resources are instances of resource types added to Kubernetes through API extensions.

They can be created using Custom Resource Definitions. 

## Sample CRD

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  # name must match the spec fields below, and be in the form: <plural>.<group>
  name: crontabs.stable.example.com
spec:
  # group name to use for REST API: /apis/<group>/<version>
  group: stable.example.com
  # list of versions supported by this CustomResourceDefinition
  versions:
    - name: v1
      # Each version can be enabled/disabled by Served flag.
      served: true
      # One and only one version must be marked as the storage version.
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                cronSpec:
                  type: string
                image:
                  type: string
                replicas:
                  type: integer
  # either Namespaced or Cluster
  scope: Namespaced
  names:
    # plural name to be used in the URL: /apis/<group>/<version>/<plural>
    plural: crontabs
    # singular name to be used as an alias on the CLI and for display
    singular: crontab
    # kind is normally the CamelCased singular type. Your resource manifests use this.
    kind: CronTab
    # shortNames allow shorter string to match your resource on the CLI
    shortNames:
    - ct
```
