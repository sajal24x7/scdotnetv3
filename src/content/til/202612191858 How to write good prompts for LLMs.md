---
title: "How to Write Good Prompts for LLMs"
slug: "how-to-write-good-prompts-for-llms"
created: 2026-12-19T18:58:00+02:00
updated: 2026-12-19T19:01:56+02:00
category: til
tags: ["ai", "llms", "prompts"]
description: How to write good prompts for LLMs
---
Not sure how much of this is valid now, these things change with new model releases. However, I feel these are good human defaults.

1. Be clear and direct.
2. Be specific, i.e. more instructions on what type of output you want, constraints, etc.
3. Structure with XML tags. This was new to me. I don't use this, but the idea is in a prompt if you are sharing some input, you can use tags like `<code> </code>`. These are useful when you are sharing large amount of data. Example:

```text
<athlete_information>
- Height: 6'2"
- Weight: 180 lbs
- Goal: Build muscle
- Dietary restrictions: Vegetarian
</athlete_information>

Generate a meal plan based on the athlete information above.
```

4. Provide sample input/output examples. One-shot or multi-shot. Could be used with XML tags for structure.