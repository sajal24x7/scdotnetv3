---
title: How Storage Works in Docker
slug: how-storage-works-in-docker
created: 2026-12-03T18:56:00.000Z
updated: 2026-12-03T19:16:49.000Z
category: til
tags:
  - docker
  - storage
description: Mounting persistent storage in docker
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117727372110008691'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n3timnqmzj2o'
  - 'https://www.threads.com/@sajal24x7/post/DgimFRjI1BJ'
---
All files created inside a container are stored on a writable container layer that sits on top os an immutable [image](/til/how-to-build-container-images) layer.

So, when you modify something in the image layer, docker creates a copy in the read-write container layer. This is where all changes happen. This is called copy-on-write.

Data written to container layer does not persist when the container is destroyed.

So, if you want the data to persist, we can mount a [volume](https://docs.docker.com/engine/storage/volumes/) to it. You can either create a new volume or use an existing file or directory (in which case you need to give full path). This second option is called [bind mount](https://docs.docker.com/engine/storage/bind-mounts/).

```bash
# Create a volume
docker volume create volume_name

## Use --volume or --mount option with docker run
## --mount is the preferred method
docker run --mount type=volume,src=<volume-name>,dst=<mount-path>
docker run --volume <volume-name>:<mount-path>
```


