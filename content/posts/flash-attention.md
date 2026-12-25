---
title: "Understanding Flash Attention"
date: 2026-08-07T12:00:00+08:00
summary: "一则关于 Online Softmax 如何更新最大值的简短笔记。"
tags:
  - LLM
  - CUDA
  - Kernel
categories:
  - AI Systems
math: true
---

## Online Softmax

$$
m_i = \max(m_{i-1}, x_i)
$$

其中 $m_i$ 表示前 $i$ 个分数中的最大值。逐块计算时，只需比较上一块保留的最大值和当前块的最大值，无需重新扫描之前的分数。
