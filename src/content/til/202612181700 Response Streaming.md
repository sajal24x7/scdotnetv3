---
title: Response Streaming
slug: response-streaming
created: 2026-12-18T15:00:00.000Z
updated: 2026-12-18T15:38:06.000Z
category: til
tags:
  - ai
  - llms
description: How response streaming works
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117809541558479737'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n4xycyteqb2w'
  - 'https://www.threads.com/@sajal24x7/post/DhGxKllGwjT'
---
This allows us to stream the model's response, instead of sending it back in one go. This solves the problem of the user looking at a empty chat box waiting for the model to respond.

To do this in python, compared to the earlier [chat](/til/how-do-multi-turn-conversations-happen-in-chatbots) option, we add a `stream=True` option in the function. 

So,

```python
messages = []
add_user_message(messages, "Write a 1 sentence description of a fake database")

stream = client.messages.create(
    model=model,
    max_tokens=1000,
    messages=messages,
    stream=True
)

for event in stream:
    print(event)
```

This of course gives a bunch of information, which we don't need. What we care about is the `RawContentBlockDeltaEvent`. We get a sequence of these blocks. 

It looks like this:

```text
RawContentBlockDeltaEvent(delta=TextDelta(text='Wh', type='text_delta'), index=0, type='content_block_delta') RawContentBlockDeltaEvent(delta=TextDelta(text='is', type='text_delta'), index=0, type='content_block_delta') RawContentBlockDeltaEvent(delta=TextDelta(text='per" database is', type='text_delta'), index=0, type='content_block_delta') RawContentBlockDeltaEvent(delta=TextDelta(text=' a distributed', type='text_delta'), index=0, type='content_block_delta') RawContentBlockDeltaEvent(delta=TextDelta(text=' No', type='text_delta'), index=0, type='content_block_delta') RawContentBlockDeltaEvent(delta=TextDelta(text='SQL system that stores', type='text_delta'), index=0, type='content_block_delta')
```

Now to get data out of it, we would updated the loop inside `for` above, but Anthropic provides a different way to do this. 

```python
messages = []
add_user_message(messages, "Write a 1 sentence description of a fake database")

with client.messages.stream(
    model=model,
    max_tokens=1000,
    messages=messages
) as stream:
    for text in stream.text_stream:
        print(text, end="")

```

Eventually, you want to get the full output and keep it somewhere.

```python
with client.messages.stream(
    model=model,
    max_tokens=1000,
    messages=messages
) as stream:
    for text in stream.text_stream:
        # Send each chunk to your client
        pass
    
    # Get the complete message for database storage
    final_message = stream.get_final_message()
```
