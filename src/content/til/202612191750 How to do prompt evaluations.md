---
title: "How to Do Prompt Evaluations"
slug: "how-to-do-prompt-evaluations"
created: 2026-12-19T17:50:00+02:00
updated: 2026-12-19T17:54:44+02:00
category: til
tags: ["ai", "anthropic"]
description: Prompt evaluations or model evaluations
---
Typically, 

1. You create a prompt
2. You create or download an eval dataset.
3. Pass this prompt + eval thing to the model
4. Then you pass this through a grader
	1. This can be model-based so a decision model or another LLM
5. Then you create an average score
6. Finally, you change prompt and repeat.

This, of course could be used to evaluate a model too. Where in you don't have step 1 and then you just continue.