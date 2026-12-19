---
title: How to Do Prompt Evaluations
slug: how-to-do-prompt-evaluations
created: 2026-12-19T15:50:00.000Z
updated: 2026-12-19T16:34:28.000Z
category: til
tags:
  - ai
  - anthropic
description: Prompt evaluations or model evaluations
syndicationUrls:
  - 'https://mastodon.social/@sajal24x7/117814038785410723'
  - 'https://bsky.app/profile/sajalchoudhary.net/post/3n4zya3wh3t2v'
  - 'https://www.threads.com/@sajal24x7/post/DhI0DWloH6o'
---
Typically, 

1. You create a prompt
2. You create or download an eval dataset.
3. Pass this prompt + eval thing to the model
4. Then you pass this through a grader
	1. This can be model-based so a decision model or another LLM
		1. With models, we should ask for strengths, weaknesses, and reasoning alongside the score. Without this context, models tend to default to middling scores around 6.
	2. This can be done through code
		1. We can check for syntax and format
	3. This can be done by a human
5. Then you create an average score
6. Finally, you change prompt and repeat.

This, of course could be used to evaluate a model too. Where in you don't have step 1 and then you just continue.

A good approach for the grader could be to check format and syntax first, and then pass it to the model based grading to check if it followed instructions. Finally you merge the scoring from code based and model evals.
