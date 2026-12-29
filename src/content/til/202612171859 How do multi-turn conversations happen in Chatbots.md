---
title: "How Do Multi-turn Conversations Happen in Chatbots"
slug: "how-do-multi-turn-conversations-happen-in-chatbots"
created: 2026-12-17T18:59:00+02:00
updated: 2026-12-17T19:13:45+02:00
category: til
tags: ["python", "ai", "claude", "api"]
description: Simulating multi-turn conversations in chatbots with simple python scripts
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117803358106300845'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n4vah3qzf226'
  - 'https://www.threads.com/@sajal24x7/post/DhD9NCOmX3g'
---
We know that models don't have any memory. Any time we are talking to an LLM, the model gets our message, then model response, then our message, then model response and so on. Everything gets appended.

I knew about it, in abstract, but today, while doing the lessons as part of my [CCAF](/now/claude-certified) prep, I found this out. 

It goes like this:
1. Two helper functions:
	1. For appending user message
	2. For appending agent message
2. Create a empty message list
3. Use append user message helper to add a question to messages list
4. Then use the chat function to make the api call.
5. Append the returned message to the messages list
6. Use the append user message helper to add user question to the messages list
7. Use the chat function to get the response
8. And on, and on, and on.

In the course it was in Python.

```python
def add_user_message(messages, text):
	user_message = {"role": "user", "content": text}
	messages.append(user_message)

def add_assistant_message(messages, text):
	assistant_message = {"role": "assistant", "content": text}
	messages.append(assistant_message)

def chat(messages):
	message = client.messages.create(
		model=model,
		max_tokens=1000,
		messages=messages,
	)
	return message.content[0].text
```

Of course, this simple architecture then works for other things - system prompts, context etc. 