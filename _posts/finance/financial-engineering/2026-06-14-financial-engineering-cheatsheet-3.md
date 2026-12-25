---
lang: zh-CN
title: "远期与期货定价 · Cheat Sheet"
date: 2026-06-14
excerpt: "远期合约中规定的未来交易价格被称为交易价格"
tags:
  - Finance
  - Financial Engineering
  - Derivatives
  - Cheat Sheet
columns:
  - financial-engineering
mathjax: true
reading_id: financial-engineering-cheatsheet-3
topics: [finance]
series: financial-engineering-review
series_order: 3
takeaways: ["定价"]
---

1. 远期合约中规定的未来交易价格被称为交易价格

- 远期价值：远期合约本身的市场价值；
- 远期价格：使远期合约当前价值为0的理论交割价格；
- 期货价格：使期货合约当前价值为0的理论叫个价格；

远期价值=标的资产价值(S)-交割价现值($$Ke^{-r(T-t)}$$)

假定：无交易费用、无税收、同一利率借入贷出，无套利。

2. 相关符号

$$T$$：合约到期日

$$S$$：远期标的资产在 $$t$$ 时间价格

$$S_T$$：远期标的资产在 $$T$$ 时间价格

$$K$$：合约交割价值

$$F$$：$$t$$ 时理论远期价格

$$f$$：远期多头在 $$t$$ 时刻的价值

## 定价

两个组合，具有相同终值，且没有额外现金流，其现值必定相等。

### 无收益资产远期合约定价

前提：

$$
S=F(1+r)^{-T}\Rightarrow F=S\cdot e^{rt}
$$

公式：

$$
f=S-Ke^{-r(T-t)}
$$

### 已知现金收益资产的远期合约定价

前提：

$$
\frac{F}{(1+r)^n}=S-I
$$

公式：

$$
f=S-I-Ke^{-r(T-t)}
\\ F=(S-I)e^{r(T-t)}
$$

### 已知收益率的远期合约定价

公式：

$$
f=Se^{(r-q)(T-t)}
$$

### 套利机会

$$F>K$$时，直接卖空标的资产，得到现金 $$S$$ 元，并将收入 $$S$$ 以无风险利率投资，最后**做多一份远期合约**，约定到期日以价格 $$K$$ 买入标的资产（用于归还）。获得$$F-K=e^{r(T-t)}-K>0$$ 收益

$$F<K$$ 时，直接买入标的资产，欠贷现金 $$S$$ 元，并将 $$S$$ 以无风险利率借贷，最后**做空一份远期合约**，约定到期日以价格 $$K$$ 卖出标的资产，期末可获得无风险利率 $$K-F$$
