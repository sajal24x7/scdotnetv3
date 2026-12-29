---
title: "Why Does a Model Create Different Outputs From the Same Input"
slug: "why-does-a-model-create-different-outputs-from-the-same-input"
created: 2026-12-29T22:12:00+02:00
updated: 2026-12-29T22:15:42+02:00
category: til
tags: ["ai", "sampling"]
description: Why a model creates different outputs from the same input
---
A model does not pick one fixed next token. It produces a probability distribution at each step and then samples from it. 

Things such as temperature contribute to this. Lower temperature makes output more probable, but boring. While higher temperature can give surprising answers.

This leads to non-determinism, wherein we don't know what the output will be for the same input. Which means we use [ai evals](/til/how-to-do-prompt-evaluations) to check for a specific property in the output, for example.