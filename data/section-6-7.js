window.END_TERM_QUESTIONS = (window.END_TERM_QUESTIONS || []).concat([
  /* =========================================================
     SECTION 6: TIME SERIES
     6.1 Trend, seasonality and resampling (3 Q)
     ========================================================= */
  {
    id: "s6-ts-p1-q174",
    source: "P1 Q174",
    marks: 2,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "trend-seasonality-resampling",
    prompt: "Primary function of pandas.resample() on a time series?",
    options: [
      { key: "A", text: "Convert DataFrame to Series" },
      { key: "B", text: "Fill missing values with interpolation" },
      { key: "C", text: "Change the frequency (daily to monthly etc.)" },
      { key: "D", text: "Test stationarity" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`df.resample('ME')` (or `'W'`, `'h'`, `'QS'`, etc.) acts like a time-based **`groupby()`** on a `DatetimeIndex`, converting a time series from one sampling frequency to another (downsampling like daily → monthly with `.mean()`/`.sum()`, or upsampling like monthly → daily with `.ffill()`/`.interpolate()`).",
      distractors: {
        "A": "Incorrect — `resample()` preserves structure (a resampled DataFrame stays a DataFrame after aggregation, unless you select a single column).",
        "B": "Incorrect — Filling missing values by interpolation is performed by `.interpolate()` (though interpolation can be chained *after* upsampling with `resample()`).",
        "D": "Incorrect — Testing stationarity uses statistical tests from `statsmodels.tsa.stattools`, such as `adfuller()` or `kpss()`, not Pandas `resample()`."
      },
      underlyingConcept: "Resampling requires a datetime-like index (`DatetimeIndex`, `TimedeltaIndex`, or `PeriodIndex`). **Downsampling** (finer → coarser) aggregates many rows into one (`mean`, `sum`, `ohlc`); **upsampling** (coarser → finer) introduces `NaN` gaps that you typically fill via `.ffill()`, `.bfill()`, or `.interpolate()`.",
      examTakeaway: "`resample()` = **frequency conversion** for time series (think *time-aware `groupby()`*)."
    }
  },
  {
    id: "s6-ts-p1-q177",
    source: "P1 Q177",
    marks: 3,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "trend-seasonality-resampling",
    prompt: "Upward trend plus increasing variance. Which two preprocessing steps?",
    options: [
      { key: "A", text: "Min-Max scaling and seasonal decomposition" },
      { key: "B", text: "Imputing and differencing" },
      { key: "C", text: "Log transformation and differencing" },
      { key: "D", text: "Standardization and moving average" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Classical forecasting models like ARIMA require **stationarity** (constant mean AND constant variance over time):\n1. **Log transformation** (`np.log(y)`) compresses large values more than small values, stabilizing **increasing variance** (requires strictly positive values $y > 0$).\n2. **Differencing** (`y_t - y_{t-1}`) removes the **upward trend**, stabilizing the mean.",
      distractors: {
        "A": "Incorrect — Linear Min-Max scaling preserves *growing variance* (merely rescales the entire series proportionally into `[0, 1]`) and does not make variance constant.",
        "B": "Incorrect — Imputing fills missing values (`NaN`); it does nothing to stabilize heteroscedastic (growing) variance.",
        "D": "Incorrect — Standardization (`(y - mean)/std`) is a linear transformation so variance still increases over time, and a moving average smooths noise rather than stabilizing multiplicative variance."
      },
      underlyingConcept: "Always stabilize **variance first**, then **mean**: $\\Delta \\log(y_t) = \\log(y_t) - \\log(y_{t-1}) \\approx \\frac{y_t - y_{t-1}}{y_{t-1}}$ converts multiplicative exponential growth into stationary additive percentage changes!",
      examTakeaway: "Growing variance → **Log transform** (or Box-Cox). Trend → **Differencing**. Order: **log first, then diff**."
    }
  },
  {
    id: "s6-ts-p4-q25",
    source: "P4 Q25",
    marks: 3,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "trend-seasonality-resampling",
    prompt: "Seasonal swings grow with the level of the series. seasonal_decompose(model=?)",
    options: [
      { key: "A", text: "'additive' because trend increases" },
      { key: "B", text: "'multiplicative' because seasonal amplitude scales with level" },
      { key: "C", text: "'additive' because only additive supported" },
      { key: "D", text: "'multiplicative' because residual sums to zero" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "When the size (amplitude) of seasonal peaks and troughs grows proportionally with the trend/level of the series, the appropriate model is **`'multiplicative'`**:\n$$Y_t = T_t \\times S_t \\times R_t$$\nHere $S_t$ acts as a percentage/ratio multiplier around `1.0` (e.g., \"December is +30% above trend\").",
      distractors: {
        "A": "Incorrect — An increasing trend *alone* does NOT determine additive vs multiplicative! What matters is whether seasonal **amplitude** stays constant (`+50` units every December → additive) or grows proportionally (`+30%` every December → multiplicative).",
        "C": "Incorrect — `statsmodels.tsa.seasonal.seasonal_decompose` supports **both** `'additive'` and `'multiplicative'`.",
        "D": "Incorrect — In a multiplicative model, residuals fluctuate around **`1.0`** (multiplicative identity), not sum to zero (zero-mean residuals correspond to additive decomposition)."
      },
      underlyingConcept: "Note that taking the logarithm transforms a multiplicative decomposition straight into an additive one: $\\log(Y_t) = \\log(T_t) + \\log(S_t) + \\log(R_t)$. Multiplicative decomposition requires strictly positive values ($Y_t > 0$).",
      examTakeaway: "Constant seasonal swing size → **`'additive'`** ($T+S+R$). Swing grows with level → **`'multiplicative'`** ($T \\times S \\times R$)."
    }
  },

  /* =========================================================
     6.2 Stationarity and ARIMA (4 Q)
     ========================================================= */
  {
    id: "s6-arima-p2-q10",
    source: "P2 Q10",
    marks: 4,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "stationarity-arima",
    prompt: "adfuller() on monthly inflation: the test determines whether:",
    options: [
      { key: "A", text: "Autocorrelation across lags" },
      { key: "B", text: "Heteroscedastic variance" },
      { key: "C", text: "A unit root exists (non-stationary)" },
      { key: "D", text: "Normal distribution" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "The **Augmented Dickey-Fuller (`adfuller`)** test is a **unit-root test**:\n- **Null hypothesis ($H_0$):** The series has a unit root (**non-stationary**).\n- **Alternative hypothesis ($H_1$):** No unit root (**stationary**).\n\nA small p-value ($p < 0.05$) rejects $H_0$, giving statistical evidence that the series is stationary.",
      distractors: {
        "A": "Incorrect — Testing overall autocorrelation across lags uses the **Ljung-Box** test (`acorr_ljungbox`) or ACF/PACF plots.",
        "B": "Incorrect — Testing heteroscedasticity uses **Breusch-Pagan**, **White**, or **ARCH** tests, not ADF.",
        "D": "Incorrect — Testing normality uses **Shapiro-Wilk**, **Jarque-Bera**, or **Kolmogorov-Smirnov** tests."
      },
      underlyingConcept: "A unit root occurs in an AR(1) process $y_t = \\phi y_{t-1} + \\varepsilon_t$ when $\\phi = 1$ (a random walk): shocks never decay, and variance grows linearly with time $t$, violating stationarity.",
      examTakeaway: "`adfuller` tests for a **unit root**: $H_0$ = non-stationary, $H_1$ = stationary."
    }
  },
  {
    id: "s6-arima-p3-q16",
    source: "P3 Q16",
    marks: 1,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "stationarity-arima",
    prompt: "pval = 0.03 from adfuller at 5% level. Conclusion?",
    options: [
      { key: "A", text: "Non-stationary" },
      { key: "B", text: "Stationary" },
      { key: "C", text: "Has trend" },
      { key: "D", text: "Noise" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Since `pval = 0.03 < 0.05` (the 5% significance level), we **reject the null hypothesis** of the ADF test. Because ADF's null hypothesis is *\"the series is non-stationary (has a unit root)\"*, rejecting it leads to the conclusion that the series is **stationary**.",
      distractors: {
        "A": "Incorrect — Classic mistake: either forgetting ADF's null is *non*-stationary (confusing it with KPSS!), or failing to compare `0.03 < 0.05`.",
        "C": "Incorrect — A stochastic/deterministic trend is a symptom of *non*-stationarity, not what rejecting a unit root implies.",
        "D": "Incorrect — White noise is one specific *special case* of stationarity (zero autocorrelation at all lags), whereas ADF establishes stationarity more broadly (not necessarily pure noise)."
      },
      underlyingConcept: "Memorize the side-by-side table so you never mix up ADF and KPSS:\n- **ADF:** $H_0$ = Non-stationary → **$p < 0.05$ = Stationary**\n- **KPSS:** $H_0$ = Stationary → **$p > 0.05$ = Stationary**.",
      examTakeaway: "ADF `p < 0.05` → **Reject non-stationary** → **Stationary**."
    }
  },
  {
    id: "s6-arima-p4-q29",
    source: "P4 Q29",
    marks: 4,
    type: "MSQ",
    topicId: "time-series",
    subtopicId: "stationarity-arima",
    prompt: "Find lines with errors.",
    code: "diff = series.diff() # Line1\nadf_p = adfuller(diff)[1] # Line2\nkpss_p = kpss(series, regression='ct')[1] # Line3\nis_stationary = (adf_p<0.05) and (kpss_p<0.05) # Line4",
    codeLang: "python",
    options: [
      { key: "A", text: "Line1" },
      { key: "B", text: "Line2" },
      { key: "C", text: "Line3" },
      { key: "D", text: "Line4" }
    ],
    correctAnswers: ["B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(B) Line2 has errors:** Two issues! (1) It tests the **differenced** series `diff`, while Line 3 runs `kpss` on the **original** `series` — comparing two different series is inconsistent! (2) `series.diff()` leaves a leading **`NaN`**, and `adfuller(diff)` raises `MissingDataError` unless `.dropna()` is applied first.\n- **(D) Line4 has a logic error:** `kpss`'s null hypothesis is **stationarity**, so stationarity requires **`kpss_p > 0.05`** (fail to reject stationarity), NOT `kpss_p < 0.05`! The correct check is `(adf_p < 0.05) and (kpss_p > 0.05)`.",
      distractors: {
        "A": "Incorrect — `diff = series.diff()` is completely valid Pandas syntax (you just need `.dropna()` when passing `diff` into `adfuller`/`kpss`).",
        "C": "Incorrect — `kpss(series, regression='ct')[1]` is valid `statsmodels` syntax (`regression='ct'` tests trend-stationarity, and index `[1]` correctly extracts the p-value)."
      },
      underlyingConcept: "Combining ADF and KPSS gives stronger diagnostics than either test alone:\n- **ADF `p < 0.05` AND KPSS `p > 0.05`** → Strictly **stationary**.\n- **ADF `p > 0.05` AND KPSS `p < 0.05`** → Strictly **non-stationary**.\n- Both agree on reject or both fail to reject → trend-stationary or difference-stationary (ambiguous, investigate further).",
      examTakeaway: "Always run ADF & KPSS on the **same NaN-free series**, and check **`(adf_p < 0.05) and (kpss_p > 0.05)`**."
    }
  },
  {
    id: "s6-arima-p3-q23",
    source: "P3 Q23",
    marks: 1,
    type: "MCQ",
    topicId: "time-series",
    subtopicId: "stationarity-arima",
    prompt: "Correct code sequence for ARIMA in statsmodels?",
    options: [
      { key: "A", text: "model.summary(); model.fit()" },
      { key: "B", text: "model=ARIMA(data,order=(1,1,1)); fit=model.fit(); print(fit.summary())" },
      { key: "C", text: "model.predict() before fit" },
      { key: "D", text: "results = fit(model)" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "In `statsmodels.tsa.arima.model.ARIMA`, the correct object-oriented lifecycle is:\n1. **Instantiate:** `model = ARIMA(data, order=(p, d, q))`\n2. **Fit:** `fit = model.fit()` — returns a separate **`ARIMAResults`** object (unlike sklearn, which mutates the estimator in place and returns `self`).\n3. **Inspect:** `print(fit.summary())` — `.summary()` is called on the returned **results** object.",
      distractors: {
        "A": "Incorrect — Calls `.summary()` *before* fitting, AND calls it on the unfitted `model` object (which doesn't even have a `.summary()` method).",
        "C": "Incorrect — Cannot generate forecasts with `.predict()` before fitting parameters.",
        "D": "Incorrect — There is no standalone `fit(model)` function in `statsmodels`; `fit()` is a **method** on `model`."
      },
      underlyingConcept: "Key API difference between **scikit-learn** and **statsmodels**:\n- **sklearn:** `est = Model().fit(X, y)` → `est.predict(X_new)`\n- **statsmodels:** `res = ARIMA(y, order=(p,d,q)).fit()` → `res.summary()`, `res.forecast(steps=h)`.",
      examTakeaway: "`statsmodels` ARIMA workflow: **`model = ARIMA(...)` → `res = model.fit()` → `res.summary()`**."
    }
  },

  /* =========================================================
     SECTION 7: RECOMMENDER SYSTEMS
     7.1 Similarity and recommenders (7 Q)
     ========================================================= */
  {
    id: "s7-rec-p2-q17",
    source: "P2 Q17",
    marks: 3,
    type: "MCQ",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "Which code computes cosine similarity?",
    options: [
      { key: "A", text: "dot/(x+y)" },
      { key: "B", text: "sum(x*y)/(sqrt(sum(x**2))*sqrt(sum(y**2)))" },
      { key: "C", text: "sum(x*y)/(sum(x**2)+sum(y**2))" },
      { key: "D", text: "sum(x*y)/(sum(x**2)*sum(y**2))" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "By definition, cosine similarity between vectors $\\mathbf{x}$ and $\\mathbf{y}$ is their dot product divided by the product of their **Euclidean (L2) norms**:\n$$\\cos(\\theta) = \\frac{\\mathbf{x} \\cdot \\mathbf{y}}{\\|\\mathbf{x}\\|_2\\,\\|\\mathbf{y}\\|_2} = \\frac{\\sum x_i y_i}{\\sqrt{\\sum x_i^2} \\cdot \\sqrt{\\sum y_i^2}}$$\nOption **(B)** implements this exact formula.",
      distractors: {
        "A": "Incorrect — Divides a scalar dot product by an elementwise vector sum `(x+y)` instead of the product of scalar L2 norms.",
        "C": "Incorrect — Uses the **sum** of squared norms in the denominator (resembling the Tanimoto/Jaccard denominator) instead of multiplying square-rooted norms.",
        "D": "Incorrect — Omits the **`sqrt(...)`** calls! Dividing by $\\|\\mathbf{x}\\|^2 \\|\\mathbf{y}\\|^2$ fails to normalize unit lengths (so $\\cos(\\mathbf{x}, \\mathbf{x})$ wouldn't equal `1`!)."
      },
      underlyingConcept: "Cosine similarity measures the **angle** between vectors, ignoring their magnitude, and always lies in `[-1, 1]` (or `[0, 1]` for non-negative ratings). Identical direction → `1`, orthogonal → `0`, opposite → `-1`. Sanity check: plug in `x = y = [1, 1]` → (B) gives `2 / (√2 · √2) = 1.0`, while (C) gives `2/4 = 0.5` and (D) gives `2/4 = 0.5`!",
      examTakeaway: "Quick sanity check on similarity formulas: plug in **`x = y = [1, 1]`** — cosine similarity MUST equal **`1`**."
    }
  },
  {
    id: "s7-rec-p3-q25",
    source: "P3 Q25",
    marks: 2,
    type: "MCQ",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "Required for user-based collaborative filtering?",
    options: [
      { key: "A", text: "User-item interaction matrix" },
      { key: "B", text: "Item content features" },
      { key: "C", text: "User features" },
      { key: "D", text: "Image embeddings" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "User-based collaborative filtering (CF) finds similar users purely from **past behavior** (ratings, clicks, purchases) and predicts unseen ratings as a similarity-weighted average of those peers' ratings. Therefore, it requires **only the user-item interaction (ratings) matrix**.",
      distractors: {
        "B": "Incorrect — Item content features (genre, director, keywords) are required for **content-based filtering**, not collaborative filtering.",
        "C": "Incorrect — Explicit user demographic/profile features (age, location) are used in demographic or hybrid recommenders, not pure user-based CF.",
        "D": "Incorrect — Image embeddings are visual content features used in multimedia content-based or deep hybrid systems, not standard user-based CF."
      },
      underlyingConcept: "Recommender paradigm split:\n- **Collaborative Filtering (user-user / item-item / matrix factorization):** Uses *only* the **user-item interaction matrix** (suffers from cold start on new users/items).\n- **Content-Based Filtering:** Uses **item/user side features** (handles new items easily).",
      examTakeaway: "Pure CF = **only user-item interaction matrix**. Content-based = **item features**."
    }
  },
  {
    id: "s7-rec-p1-q194",
    source: "P1 Q194",
    marks: 1,
    type: "NAT",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "X = cosine similarity of Bruce and Gordon (truncated, 2 decimals)",
    code: "Alfred 3 5 1 5 | Bruce 3 4 5 5 | Gordon 3 3 3 3 | Robin 2 0 1 4",
    codeLang: "text",
    correctValue: 0.98,
    tolerance: 0.01,
    answerDisplay: "0.98",
    unitHint: "Enter cosine similarity truncated to 2 decimals.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Extract the rating vectors:\n- **Bruce (B)** = `(3, 4, 5, 5)`\n- **Gordon (G)** = `(3, 3, 3, 3)`\n\nCompute dot product and norms:\n- $\\mathbf{B} \\cdot \\mathbf{G} = 3(3) + 4(3) + 5(3) + 5(3) = 3(3+4+5+5) = 3(17) = \\mathbf{51}$\n- $\\|\\mathbf{B}\\| = \\sqrt{3^2 + 4^2 + 5^2 + 5^2} = \\sqrt{9 + 16 + 25 + 25} = \\sqrt{75} \\approx \\mathbf{8.6603}$\n- $\\|\\mathbf{G}\\| = \\sqrt{9 + 9 + 9 + 9} = \\sqrt{36} = \\mathbf{6}$\n\n$$\\cos(\\mathbf{B}, \\mathbf{G}) = \\frac{51}{\\sqrt{75} \\times 6} = \\frac{51}{51.9615} \\approx 0.9815 \\xrightarrow{\\text{truncate}} \\mathbf{0.98}$$",
      commonTraps: [
        "Using Pearson correlation instead of cosine similarity: Gordon is constant `(3,3,3,3)` so Pearson would divide by zero (`NaN`), whereas cosine similarity is `0.98`!",
        "Forgetting to take square roots of `75` and `36`."
      ],
      underlyingConcept: "Notice Gordon's ratings are all equal (`3,3,3,3`). Because cosine similarity compares vector *direction* against the uniform diagonal `[1,1,1,1]`, any user with fairly balanced high ratings gets a cosine similarity near `1.0` with Gordon!",
      examTakeaway: "Write `dot`, `||u||`, `||v||` separately before dividing, and check whether the prompt says **truncated** vs **rounded**."
    }
  },
  {
    id: "s7-rec-p1-q195",
    source: "P1 Q195",
    marks: 2,
    type: "NAT",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "Y = cosine similarity of Bruce and Robin (truncated, 2 decimals)",
    code: "Bruce=(3,4,5,5), Robin=(2,0,1,4)",
    codeLang: "text",
    correctValue: 0.78,
    tolerance: 0.01,
    answerDisplay: "0.78",
    unitHint: "Enter cosine similarity truncated to 2 decimals.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute dot product and Euclidean norms for `B = (3, 4, 5, 5)` and `R = (2, 0, 1, 4)`:\n- $\\mathbf{B} \\cdot \\mathbf{R} = (3)(2) + (4)(0) + (5)(1) + (5)(4) = 6 + 0 + 5 + 20 = \\mathbf{31}$\n- $\\|\\mathbf{B}\\| = \\sqrt{9 + 16 + 25 + 25} = \\sqrt{75} \\approx \\mathbf{8.6603}$\n- $\\|\\mathbf{R}\\| = \\sqrt{2^2 + 0^2 + 1^2 + 4^2} = \\sqrt{4 + 0 + 1 + 16} = \\sqrt{21} \\approx \\mathbf{4.5826}$\n\n$$\\cos(\\mathbf{B}, \\mathbf{R}) = \\frac{31}{\\sqrt{75} \\times \\sqrt{21}} = \\frac{31}{39.6863} \\approx 0.7811 \\xrightarrow{\\text{truncate}} \\mathbf{0.78}$$",
      commonTraps: [
        "Dropping the 2nd coordinate (`4`) from `||B||` because Robin rated it `0`! Under the exam paper's convention, cosine similarity is computed on the **full 4-D vectors** (dropping column 2 gives `31 / (√59 · √21) = 0.88`, NOT `0.78`)."
      ],
      underlyingConcept: "Notice `||B|| · ||R|| = √(75 × 21) = √1575 ≈ 39.686`. Combining inside one square root (`sqrt(sum_b2 * sum_r2)`) saves calculator steps and prevents rounding drift.",
      examTakeaway: "In these past papers, always compute cosine similarity on the **full vectors** (treat `0` as `0`, not dropped when computing norms)."
    }
  },
  {
    id: "s7-rec-p1-q196",
    source: "P1 Q196",
    marks: 2,
    type: "NAT",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "Predict Robin's rating for Title C (user-user CF, 3 decimals)",
    code: "Raters of C: Alfred 5 (sim 0.76), Bruce 4 (sim 0.78), Gordon 3 (sim 0.76)",
    codeLang: "text",
    correctValue: 4.0,
    tolerance: 0.15,
    answerDisplay: "~4.0 (accepted 3.8 to 4.1)",
    unitHint: "Enter the predicted rating (3.8 to 4.1 accepted).",
    needsVerification: true,
    verificationNote: "In the source revision deck, P1 Q194 lists ratings without column titles (`Title A..D`). Using `Alfred=5, Bruce=4, Gordon=3` matches **column 2** (`5, 4, 3`) of P1 Q194's table and yields `4.000` (with rounded sims `0.76, 0.78, 0.76`) or `3.999` (with exact sims `0.7606, 0.7811, 0.7638`). Slide warns to verify which column is Title C in the original paper.",
    explanation: {
      whyCorrect: "Apply the similarity-weighted average formula over all users who rated Title C:\n$$\\hat{r}_{\\text{Robin}, C} = \\frac{\\sum_v \\mathrm{sim}(\\text{Robin}, v) \\cdot r_{v, C}}{\\sum_v |\\mathrm{sim}(\\text{Robin}, v)|}$$\nSubstitute the given ratings and similarities:\n- Numerator: $(0.76 \\times 5) + (0.78 \\times 4) + (0.76 \\times 3) = 3.80 + 3.12 + 2.28 = \\mathbf{9.20}$\n- Denominator: $0.76 + 0.78 + 0.76 = \\mathbf{2.30}$\n\n$$\\hat{r}_{\\text{Robin}, C} = \\frac{9.20}{2.30} = \\mathbf{4.000}$$\n*(Using unrounded exact similarities `0.7606, 0.7811, 0.7638` gives `9.2189 / 2.3055 = 3.999` — both round to `4.0`!)*",
      commonTraps: [
        "Dividing by the count of raters (`3`) instead of the **sum of absolute similarities** (`2.30`), giving `9.20/3 = 3.07`.",
        "Forgetting to multiply each rating by its corresponding user's similarity weight."
      ],
      underlyingConcept: "User-based collaborative filtering forms a weighted average where more similar neighbors exert more influence over the predicted rating. Dividing by $\\sum |\\mathrm{sim}|$ guarantees the prediction remains normalized within the original rating scale (e.g., `[1, 5]`). Notice the symmetry here: Alfred (`5`) and Gordon (`3`) share equal weight (`0.76`), balancing symmetrically around Bruce (`4`)!",
      examTakeaway: "Weighted average denominator is **$\\sum |\\mathrm{sim}|$**, NOT the number of users $k$!"
    }
  },
  {
    id: "s7-rec-p4-q30",
    source: "P4 Q30",
    marks: 5,
    type: "NAT",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "Predict U4's rating of I5 with user-user CF (2 decimals).",
    code: "    I1 I2 I3 I4 I5\nU1   4  5  0  3  4\nU2   5  4  4  0  5\nU3   1  0  5  4  1\nU4   4  4  0  2  0",
    codeLang: "text",
    correctValue: 3.86,
    tolerance: 0.02,
    answerDisplay: "3.86",
    unitHint: "Enter the predicted rating rounded to 2 decimal places.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Target user is **U4** = `(4, 4, 0, 2, 0)` (note `0` means unrated for `I5`). All other users (`U1`, `U2`, `U3`) rated `I5`: `U1→4`, `U2→5`, `U3→1`.\n\n**Step 1: Compute norms (on full 5-D vectors)**\n- $\\|U_4\\| = \\sqrt{16+16+0+4+0} = \\sqrt{36} = \\mathbf{6}$\n- $\\|U_1\\| = \\sqrt{16+25+0+9+16} = \\sqrt{66} \\approx \\mathbf{8.124}$\n- $\\|U_2\\| = \\sqrt{25+16+16+0+25} = \\sqrt{82} \\approx \\mathbf{9.055}$\n- $\\|U_3\\| = \\sqrt{1+0+25+16+1} = \\sqrt{43} \\approx \\mathbf{6.557}$\n\n**Step 2: Cosine similarities with U4**\n- $\\mathrm{sim}(U_1, U_4) = \\frac{16+20+0+6+0}{8.124 \\times 6} = \\frac{42}{48.744} \\approx \\mathbf{0.8616}$\n- $\\mathrm{sim}(U_2, U_4) = \\frac{20+16+0+0+0}{9.055 \\times 6} = \\frac{36}{54.332} \\approx \\mathbf{0.6626}$\n- $\\mathrm{sim}(U_3, U_4) = \\frac{4+0+0+8+0}{6.557 \\times 6} = \\frac{12}{39.345} \\approx \\mathbf{0.3050}$\n\n**Step 3: Weighted average prediction for `I5`**\n$$\\hat{r}_{U_4, I_5} = \\frac{0.8616(4) + 0.6626(5) + 0.3050(1)}{0.8616 + 0.6626 + 0.3050} = \\frac{3.4464 + 3.3130 + 0.3050}{1.8292} = \\frac{7.0644}{1.8292} \\approx \\mathbf{3.86}$$",
      commonTraps: [
        "Dividing by `3` instead of $\\sum |\\mathrm{sim}| \\approx 1.829$ (gives `2.35`, way too low!).",
        "Taking the unweighted mean `(4+5+1)/3 = 3.33` — ignores that U1 and U2 are far more similar to U4 than U3 is.",
        "Forgetting to keep `I5` inside the denominator norms `||U1||, ||U2||, ||U3||` (exam convention computes cosine similarity on the full vectors)."
      ],
      underlyingConcept: "Notice `U4` resembles `U1` strongly (`0.86`), `U2` moderately (`0.66`), and `U3` weakly (`0.31`). Therefore the weighted prediction (`3.86`) sits much closer to U1's `4` and U2's `5` than to U3's `1` — confirming sanity at a glance!",
      examTakeaway: "Keep 3–4 decimal places for similarities, divide by $\\sum |\\mathrm{sim}|$, and always sanity-check that the prediction leans toward the highest-similarity users."
    }
  },
  {
    id: "s7-rec-p4-q6",
    source: "P4 Q6",
    marks: 4,
    type: "MCQ",
    topicId: "recommender-systems",
    subtopicId: "similarity-recommenders",
    prompt: "NearestNeighbors(n_neighbors=11, metric='cosine') on 19 binary genre columns. Which is TRUE?",
    options: [
      { key: "A", text: "distances returned are cosine similarities in [-1,1]" },
      { key: "B", text: "n_neighbors=11 is used because the nearest neighbour is the movie itself, dropped via indices.flatten()[1:]" },
      { key: "C", text: "Movies sharing no genre still get positive cosine similarity" },
      { key: "D", text: "Fitting requires the user-item ratings matrix" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "To recommend **10 similar movies** when querying a movie that is already inside the fitted dataset, the query movie itself will be returned first with cosine distance `0.0`. Therefore you ask for `n_neighbors = 10 + 1 = 11` and slice off index `0` using `indices.flatten()[1:]` to keep the 10 *other* closest movies.",
      distractors: {
        "A": "Incorrect — `kneighbors()` returns **cosine *distances*** (`1 - cosine_similarity`), which lie in **`[0, 2]`** (and `[0, 1]` for non-negative binary genre vectors), NOT cosine similarities in `[-1, 1]`.",
        "C": "Incorrect — Two binary genre vectors with zero shared genres are orthogonal: their dot product is `0`, so cosine similarity is **`0`** (cosine distance = `1.0`), never positive.",
        "D": "Incorrect — This is a **content-based** recommender built strictly on the **19 binary genre (item feature) columns** — no user-item ratings matrix is needed at all."
      },
      underlyingConcept: "Always distinguish **similarity** vs **distance** in scikit-learn:\n- `cosine_similarity(X, Y)` → higher = more similar (`1` = identical).\n- `NearestNeighbors(metric='cosine').kneighbors(X)` → **lower = more similar** (`0` = identical, equals `1 - similarity`).",
      examTakeaway: "Content-based kNN querying an in-sample item: request **`k + 1` neighbors** and slice **`[1:]`** to drop the item itself."
    }
  }
]);
