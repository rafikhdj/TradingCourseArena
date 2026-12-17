-- Flashcard Data Insert Script
-- Run this AFTER create_flashcards.sql

-- Add graph_type column if not exists
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS graph_type TEXT;

-- Clean existing data
DELETE FROM flashcard_progress;
DELETE FROM flashcards;
DELETE FROM flashcard_tags;
DELETE FROM flashcard_decks;

-- ==========================================
-- DECK 1: Introduction to Options & Futures
-- ==========================================
INSERT INTO flashcard_decks (id, title, description, icon_emoji, order_index) VALUES
('d0000001-0000-0000-0000-000000000001', 'Introduction to Options & Futures', 'Vanilla options basics, futures and forwards — definitions, payoffs, moneyness, pin risk, settlement, forward pricing.', '📘', 1);

-- Tags for Deck 1
INSERT INTO flashcard_tags (id, deck_id, name, order_index) VALUES
('a0000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'Definitions', 1),
('a0000002-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'Settlement & Pin Risk', 2),
('a0000003-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'Payoff Diagrams', 3),
('a0000004-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'Futures & Forwards', 4),
('a0000005-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'Put-Call Parity', 5);

-- ==========================================
-- CARDS: Definitions
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001',
'What are the 4 parameters that define a vanilla option?',
'Think strike, size, date, exercise type...',
'A vanilla option is defined by:
• Strike price K (exercise price)
• Contract size (underlying amount, typically 100)
• T (expiration date) — in Europe: 3rd Friday of the month
• Exercise type: European (EU) or American (US)
EU = exercisable only at expiration
US = exercisable at any time up to expiration',
NULL, NULL, 1);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000002-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001',
'What is the difference between spot price S and forward price F?',
'One is today''s price, the other is the expected price at T...',
'S = spot price, the current traded price of the underlying.
F = forward price, the expected price of the underlying at expiration T.
Also called St when it''s a tradable product (future).
• For a non-dividend paying stock: F grows with interest rate
• For a dividend paying stock: F is reduced by the dividend',
'["F_t = (S_t - PV(D)) × e^{r(T-t)}"]', NULL, 2);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000003-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001',
'What is the intrinsic value of a call and a put?',
'Think about the cash flow from exercising...',
'Intrinsic value = cash flow you would receive by exercising NOW.
• Call intrinsic value: max(F - K, 0)
• Put intrinsic value: max(K - F, 0)
An option''s total value = intrinsic value + time value (premium)',
'["C = C_intrinsic + C_time", "Call intrinsic = max(F - K, 0)", "Put intrinsic = max(K - F, 0)"]', NULL, 3);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000004-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001',
'What is the moneyness of an option? Define ITM, ATM, OTM.',
'Compare F (forward) to K (strike)...',
'Moneyness describes the relationship between the forward price F and strike K.

| Moneyness | Call (C) | Put (P) |
|-----------|----------|---------|
| ITM       | F > K    | F < K   |
| ATM       | F = K    | F = K   |
| OTM       | F < K    | F > K   |

ITM = positive intrinsic value
ATM = strike equals forward price
OTM = exercising would create a loss',
NULL, NULL, 4);

-- ==========================================
-- CARDS: Settlement & Pin Risk
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000005-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000002-0000-0000-0000-000000000001',
'What are the two types of settlement at expiration?',
'Cash vs physical...',
'Two types of settlement when exercising an option:
• Cash settlement: the option holder receives the cash difference between S and K. Used for index options.
• Physical delivery: the holder receives the stock and pays K (for call options). Used for single stock options.',
NULL, NULL, 5);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000006-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000002-0000-0000-0000-000000000001',
'What is pin risk and how do you manage it?',
'What happens when S expires exactly at K?',
'Pin risk occurs when the underlying expires EXACTLY at the strike K.
• If short the option: the counterparty may or may not exercise → we cannot know our position after expiration (Friday close) until Monday morning.
• It leads to an uncertain delta position over the weekend.
Management: trade out of HALF of the total possible position.
→ Less risk, but still unfavorable. There is no perfect solution.',
NULL, NULL, 6);

-- ==========================================
-- CARDS: Payoff Diagrams
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000007-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000003-0000-0000-0000-000000000001',
'Describe the payoff profile of a Long Call.',
'Limited downside, unlimited upside...',
'Long Call characteristics:
• Pay premium upfront to buy the right to purchase at K
• Profit: unlimited to the upside (market goes up)
• Loss: limited to the premium paid
• Break-even: S = K + premium
• View: bullish (expects market to rise)',
NULL, 'call_long', 7);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000008-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000003-0000-0000-0000-000000000001',
'Describe the payoff profile of a Long Put.',
'Limited upside, profits when market falls...',
'Long Put characteristics:
• Pay premium upfront to buy the right to sell at K
• Profit: limited to K - premium (stock can''t go below 0)
• Loss: limited to the premium paid
• Break-even: S = K - premium
• View: bearish (expects market to fall)',
NULL, 'put_long', 8);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000009-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000003-0000-0000-0000-000000000001',
'Describe the payoff profile of a Short Call.',
'Opposite of long call — you collect the premium...',
'Short Call characteristics:
• Receive premium upfront, obligation to sell at K if assigned
• Profit: limited to the premium received
• Loss: unlimited if market rises
• Break-even: S = K + premium received
• View: neutral to bearish',
NULL, 'call_short', 9);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000010-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000003-0000-0000-0000-000000000001',
'Describe the payoff profile of a Short Put.',
'Opposite of long put — you collect the premium...',
'Short Put characteristics:
• Receive premium upfront, obligation to buy at K if assigned
• Profit: limited to the premium received
• Loss: limited to K - premium (stock can''t go below 0)
• Break-even: S = K - premium received
• View: neutral to bullish',
NULL, 'put_short', 10);

-- ==========================================
-- CARDS: Futures & Forwards
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000011-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000004-0000-0000-0000-000000000001',
'What is the key difference between a future and a forward?',
'One is exchange-traded, the other is OTC...',
'Future: standardized, exchange-traded contract. Always settles.
Forward: OTC contract, never yields initial cash flow. A future IS a forward, but not vice versa.
Key point: entering a forward/future contract at valid forward price NEVER yields initial cash flow — you simply agree to pay F for an asset in the future.
• Index futures → cash settlement
• Single stock futures → physical delivery',
NULL, NULL, 11);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000012-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000004-0000-0000-0000-000000000001',
'How do you calculate the forward price F of a stock paying a dividend?',
'Start with spot, add interest, subtract dividend...',
'To calculate the forward price:
1. Start at spot price S_t
2. Add the interest component e^(r(T-t))
3. Subtract the present value of dividends PV(D)

Example: If Sep future = 1000, dividend in Oct = 20
→ Oct forward = 1000 - 20 = 980
→ Nov forward = 980 - 5 = 975
→ Dec forward = 975 - 10 = 965',
'["F_t = (S_t - PV(D)) × e^{r(T-t)}"]', NULL, 12);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000013-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000004-0000-0000-0000-000000000001',
'What is the carrying cost of a future?',
'Futures don''t have a premium — they have this instead...',
'Futures don''t have a premium. Instead, they have a carrying cost:
the implicit cost of holding a futures position.
• Carrying cost = T × r × K
• Futures prices already incorporate interest and dividends
• In the formula, we subtract dividends because the seller will earn them — the holder of the future is disadvantaged',
NULL, NULL, 13);

-- ==========================================
-- CARDS: Put-Call Parity
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000014-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000005-0000-0000-0000-000000000001',
'What is Put-Call Parity (CPP) and what is the formula?',
'The relationship between C, P, S, K, r, D...',
'Put-Call Parity is the fundamental no-arbitrage relationship between a call and put with the same strike and maturity. It is derived by constructing a zero-cost, zero-risk portfolio.
• A call IS a put and vice versa (via synthetics)',
'["C - P = S_t - K×e^{-r(T-t)} - PV(D)", "C - P = (F - K) × e^{-r(T-t)}", "C = P + S_t - K×e^{-r(T-t)} - PV(D)"]', NULL, 14);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000015-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000005-0000-0000-0000-000000000001',
'What are Conversions and Reversals? How are they related to CPP?',
'Long stock + short call + long put = ?',
'Conversions and Reversals are the most direct applications of Put-Call Parity.
• Conversion: Long stock + Long put + Short call → delta-neutral, flat payoff
• Reversal: Short stock + Long call + Short put → delta-neutral, flat payoff
Both are DELTA-NEUTRAL strategies. The payoff is a flat line independent of the stock level.
The synthetic creates a short/long stock position that offsets the actual stock position.',
NULL, NULL, 15);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000016-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'a0000005-0000-0000-0000-000000000001',
'What is a Box strategy and what is its value?',
'Reversal on K1 + Conversion on K2...',
'A Box = Reversal(K1) + Conversion(K2), where K1 < K2.
It''s a combination of two synthetic positions at different strikes.
Long Box = P2 - C2 + C1 - P1
The value of the box is purely a function of the interest rate.
The box has a FIXED payoff → used to "fit" the interest rate the market is pricing.
Note: Box is NOT completely risk-free due to pin risk.',
'["Box(K1, K2) = (K2 - K1) × e^{-r(T-t)}"]', NULL, 16);

-- ==========================================
-- DECK 2: Pricing & Early Exercise
-- ==========================================
INSERT INTO flashcard_decks (id, title, description, icon_emoji, order_index) VALUES
('d0000002-0000-0000-0000-000000000001', 'Pricing & Early Exercise', 'Put-Call Parity, synthetic structures, pricing variables, volatility, implied vol, early exercise for calls and puts, short stock fee.', '💰', 2);

-- Tags for Deck 2
INSERT INTO flashcard_tags (id, deck_id, name, order_index) VALUES
('a0000006-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'Put-Call Parity', 1),
('a0000007-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'Pricing Variables', 2),
('a0000008-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'Time Value', 3),
('a0000009-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'Early Exercise', 4);

-- ==========================================
-- CARDS: Put-Call Parity (Deck 2)
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000017-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000006-0000-0000-0000-000000000001',
'Derive Put-Call Parity from scratch. What is the key insight?',
'Build a zero-cost, zero-risk portfolio at time t...',
'Put-Call Parity is derived by constructing a self-financing portfolio that costs 0 today and pays 0 at expiration regardless of where the stock ends up. The portfolio is: Sell call + Buy put + Buy stock + Borrow money. At expiration, whether S_T > K or S_T < K, all cash flows cancel out to zero. Since the payoff is always 0, the initial cost must also be 0 — otherwise there would be a risk-free profit (free lunch). The key insight is that a call IS a put when combined with the right position in the stock and borrowing. This relationship is the building block of all option pricing: if you can''t price options with the same strike and maturity, you can''t price an entire option chain.',
'["C - P = S_t - Ke^{-r(T-t)} - PV(D)", "C - P = (F - K) × e^{-r(T-t)}", "C = P + S_t - Ke^{-r(T-t)} - PV(D)"]', NULL, 17);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000018-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000006-0000-0000-0000-000000000001',
'What is the "synthetic fit" and why does it matter in practice?',
'Think about pricing accuracy and the forward...',
'The synthetic fit refers to the accuracy of pricing a call and put with the same strike and maturity relative to each other. Since C - P replicates the payoff of a stock position in the future, pricing the call and put accurately is equivalent to pricing the forward accurately. In practice, when you trade a call you can immediately calculate what the corresponding put price should be, and vice versa. This provides a benchmark to evaluate whether a trade was good or not. If C - P is mispriced relative to (F-K)e^(-r(T-t)), there is an arbitrage opportunity.',
'["C - P = (F - K) × e^{-r(T-t)}"]', NULL, 18);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000019-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000006-0000-0000-0000-000000000001',
'What are Conversions and Reversals? Why are they delta-neutral?',
'Long stock + long put + short call = flat payoff...',
'Conversions and Reversals are the most direct representations of Put-Call Parity. A Conversion is: Long stock + Long put(K) + Short call(K). A Reversal is: Short stock + Long call(K) + Short put(K). Both structures are delta-neutral because the synthetic position exactly offsets the real stock position. For a Conversion: the synthetic short stock (short call + long put) cancels the real long stock, giving total delta = 0. For a Reversal: the synthetic long stock (long call + short put) cancels the real short stock. The payoff is a flat line completely independent of the stock level. These are the most common delta-neutral strategies in market making.',
NULL, NULL, 19);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000020-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000006-0000-0000-0000-000000000001',
'What is a Box strategy? How do you price it?',
'Reversal(K1) + Conversion(K2), where K1 < K2...',
'A Box is the combination of a Reversal at the lower strike K1 and a Conversion at the higher strike K2. It has a fixed payoff at expiration equal to (K2 - K1), regardless of where the stock ends up. Its value today is the present value of that fixed payoff, which depends purely on the interest rate. This is why the box is used to "fit" the interest rate: if you know the box price in the market, you can back out the implied interest rate that the market is pricing. A long box requires an initial cash outflow — you pay for it upfront. Memory trick: you buy the lower strike call (cheaper) and sell the higher strike call (more expensive). Note that the box is NOT completely risk-free — it is still subject to pin risk at expiration.',
'["Box(K1,K2) = (K2 - K1) × e^{-r(T-t)}", "Long Box = P2 - C2 + C1 - P1", "Short Box = C2 - P2 - C1 + P1"]', NULL, 20);

-- ==========================================
-- CARDS: Pricing Variables (Deck 2)
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000021-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001',
'How does each pricing variable affect call and put values?',
'Think about how each factor affects the forward F first, then the option...',
'The key is to think through the forward first. Anything that raises F raises C and lowers P, since C - P = (F-K)e^(-r). For European options, maturity is ambiguous because a dividend between two expirations can make a longer-dated call cheaper than a shorter-dated one. For American options, maturity always increases value because the holder has all the rights of the shorter option plus the right to exercise over a longer period. Volatility always increases value for both calls and puts — more movement means more chance of going deeper ITM. The short stock fee acts exactly like a dividend: it reduces the forward price and therefore decreases call value and increases put value.

| Factor          | EU Call | EU Put | US Call | US Put |
|-----------------|---------|--------|---------|--------|
| Stock price S ↑ |    +    |   -    |    +    |   -    |
| Strike K ↑      |    -    |   +    |    -    |   +    |
| Maturity T ↑    |    ?    |   ?    |    +    |   +    |
| Volatility σ ↑  |    +    |   +    |    +    |   +    |
| Interest rate r↑|    +    |   -    |    +    |   -    |
| Dividend D ↑    |    -    |   +    |    -    |   +    |
| Short stock fee↑|    -    |   +    |    -    |   +    |',
NULL, NULL, 21);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000022-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001',
'Why does interest rate increase the call and decrease the put?',
'Think about the effect on the forward price F...',
'The interest rate affects option pricing through its impact on the forward price. When r increases, the forward F = (S - PV(D)) × e^(r(T-t)) increases. Since the call payoff scales positively with F (max(F-K, 0)), the call becomes more valuable. Since the put payoff scales negatively with F (max(K-F, 0)), the put loses value. The intuition is that a higher interest rate makes holding cash more valuable — you prefer to pay for the stock later (via a call) rather than now. Via CPP: r ↑ → F ↑ → (F-K) ↑ → C - P ↑ → call up and/or put down.',
'["r ↑ → F ↑ → C ↑, P ↓", "F_t = (S_t - PV(D)) × e^{r(T-t)}"]', NULL, 22);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000023-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001',
'What is the Short Stock Fee (SSF) and how does it affect option pricing?',
'Shares can only be sold short if borrowed — what does that cost?',
'The Short Stock Fee (borrow rate) is the fee paid to borrow shares in order to sell them short. Shares cannot be sold limitlessly — they must be borrowed from a market participant who owns them. The SSF acts exactly like a dividend in its effect on the forward price: it lowers F, which decreases call value and increases put value. The fee is paid directly when borrowing shares. From the option pricer''s perspective, the SSF is a cost for the short seller but a premium received by the stock owner who lends shares. In the forward formula, SSF is subtracted alongside the dividend yield q.',
'["F_t = S × e^{(r - SSF - q)(T-t)}", "SSF ↑ → F ↓ → C ↓, P ↑", "EE call via SSF if: SSF > P_time + K × r × (T-t)"]', NULL, 23);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000024-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001',
'What is volatility and why is it the most important pricing variable for a market maker?',
'Think about uncertainty and the probability of becoming ITM...',
'Volatility is the annualized standard deviation of the daily log-returns of the underlying. It represents the degree of uncertainty about future price movements. Mathematically, log-returns are assumed to be i.i.d. and by the Central Limit Theorem their sum converges to a normal distribution, so ln(S_n/S_0) is normally distributed with mean μ and variance σ². Volatility is the most important variable for market makers because all other pricing inputs (S, K, T, r, D, SSF) are observable by all participants. Volatility is the only unknown — it is where market makers differentiate themselves and generate edge. The daily expected move is σ divided by the square root of 256 trading days.',
'["ln(S_n/S_0) ~ N(μ, σ²)", "Daily move = σ / √256"]', NULL, 24);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000025-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001',
'What is implied volatility? Why is it different from historical volatility?',
'Reverse-engineer it from the market price...',
'Implied volatility is the value of σ that, when plugged into the Black-Scholes formula with all other known inputs (S, K, T, r, D), gives back the current market price of the option. It is obtained by reverse-engineering the pricing formula. Implied vol represents the market consensus on expected future movement of the underlying. It differs from historical volatility because historical vol measures what the market did in the past, while implied vol reflects what participants expect in the future. They diverge due to supply and demand, fear, and anticipated events like earnings or central bank decisions. When IV is higher than historical vol, options are considered expensive. When IV is lower, options are cheap. This difference is the core of volatility trading.',
NULL, NULL, 25);

-- ==========================================
-- CARDS: Time Value (Deck 2)
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000026-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000008-0000-0000-0000-000000000001',
'How does an option''s total value decompose into intrinsic and time value?',
'Total value = intrinsic + time premium...',
'An option''s total value has two components. The intrinsic value is the cash flow you would receive from exercising right now: max(F-K, 0) for a call and max(K-F, 0) for a put. The time value (time premium) is the additional value coming from the possibility that the option moves further ITM before expiration. It is directly related to volatility and time remaining. OTM options have only time value since their intrinsic value is zero. ITM options have both. ATM options have the maximum time value. A key consequence of Put-Call Parity is that the time value of an ITM call equals the price of the corresponding OTM put with the same strike and maturity — exercising early means giving up exactly this amount.',
'["C = C_intrinsic + C_time", "C_time(ITM call) = P_time(OTM put) — same K and T", "Call intrinsic = max(F - K, 0)", "Put intrinsic = max(K - F, 0)"]', NULL, 26);

-- ==========================================
-- CARDS: Early Exercise (Deck 2)
-- ==========================================

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000027-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000009-0000-0000-0000-000000000001',
'When should you early exercise an American CALL? What is the cost-benefit analysis?',
'You give up time value but gain the dividend...',
'Early exercise of a call only makes sense when the option is ITM. For non-dividend paying stocks, calls are almost never early exercised because exercising means giving up the time value with no benefit in return. For dividend-paying stocks, the cost of early exercise is the time value given up (equal to the put with the same strike and maturity) plus the interest you would have earned on the strike price K if you had kept your cash instead of paying K now. The benefit is receiving the dividend that would otherwise be lost. You should exercise only when the dividend exceeds the total cost. In practice, you exercise as close to the dividend date as possible to minimize the interest and time value sacrificed. All calls where D > P_time + K × r × (T-t) are early exercisers.',
'["Exercise call if: D > P_time + K × r × (T-t)", "Cost of EE = P_time + K × r × (T-t)", "Benefit of EE = Dividend D"]', NULL, 27);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000028-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000009-0000-0000-0000-000000000001',
'When should you early exercise an American PUT?',
'You receive the strike and start earning interest on it...',
'For puts, early exercise has nothing to do with dividends — in fact, you should never exercise a put before the ex-dividend date because the stock will drop afterward making the put more valuable. The benefit of early exercising a put is receiving the strike price K immediately and starting to earn interest on it. The cost is giving up the time value of the put, which equals the value of the call with the same strike and maturity. You early exercise when the interest earned on K exceeds the time value given up. The ex-dividend date is the day on which a stock trades without entitlement to the next dividend. After that date the underlying drops, the put becomes more ITM, and early exercise becomes more relevant.',
'["Exercise put if: K × r × (T-t) > C_time", "Benefit of EE put = K × r × (T-t)", "Cost of EE put = P_time = C_time (same K and T)"]', NULL, 28);

INSERT INTO flashcards (id, deck_id, tag_id, question, hint, answer, formulas, graph_type, order_index) VALUES
('c0000029-0000-0000-0000-000000000001', 'd0000002-0000-0000-0000-000000000001', 'a0000009-0000-0000-0000-000000000001',
'What happens to Put-Call Parity when early exercise is possible?',
'CPP assumes you can replicate the payoff — what breaks this?',
'Put-Call Parity holds exactly only for European options. For American options, CPP breaks down as soon as an option becomes a potential early exerciser. The reason is that once early exercise is rational, the payoff of the option can no longer be replicated by simply trading the underlying and the opposite option. The American option must be priced on the shorter future (the cum-dividend forward at the day of early exercise), while the European equivalent is priced on the longer future at expiration. The price difference between the American and European option is called the early exercise premium. American options are always worth at least as much as their European equivalents. The early exercise premium is also linked to additional gamma: near the indifference point, the delta swings sharply from below 100 to 100, creating extra gamma that adds value.',
NULL, NULL, 29);
