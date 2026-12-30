window.END_TERM_QUESTIONS = (window.END_TERM_QUESTIONS || []).concat([
  /* =========================================================
     SECTION 4: EVALUATION METRICS
     4.1 Classification metrics (7 Q)
     ========================================================= */
  {
    id: "s4-clf-p1-q175",
    source: "P1 Q175",
    marks: 3,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "Which class has the highest recall?",
    code: "True\\Pred  C1  C2  C3\nClass 1    11   2   1\nClass 2     4   9   3\nClass 3     0   4  11",
    codeLang: "text",
    options: [
      { key: "A", text: "Class 1" },
      { key: "B", text: "Class 2" },
      { key: "C", text: "Class 3" },
      { key: "D", text: "Cannot be computed" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Since **True labels are rows**, Recall for class $i$ is $\\frac{\\text{diagonal entry } M_{i,i}}{\\text{row sum } \\sum_j M_{i,j}}$:\n- **Class 1:** $\\frac{11}{11 + 2 + 1} = \\frac{11}{14} \\approx \\mathbf{0.786}$ ← **highest!**\n- **Class 2:** $\\frac{9}{4 + 9 + 3} = \\frac{9}{16} = 0.5625$\n- **Class 3:** $\\frac{11}{0 + 4 + 11} = \\frac{11}{15} \\approx 0.733$\n\nTherefore **(A) Class 1** has the highest recall.",
      distractors: {
        "B": "Incorrect — Class 2 has the *lowest* recall (`9/16 = 0.5625`) because 7 true Class-2 samples were misclassified as C1 or C3.",
        "C": "Incorrect — Notice **Class 3** has the highest **precision** (`11/15 = 0.733`, tied against `C1`'s column sum `11/15 = 0.733`) and same raw TP count `11` as Class 1 — but its row sum (`15`) is larger than Class 1's (`14`), so its recall (`0.733`) is lower than Class 1's (`0.786`).",
        "D": "Incorrect — Multi-class per-class recall is directly computable from a standard confusion matrix (diagonal ÷ row sum)."
      },
      underlyingConcept: "On any confusion matrix with **True = Rows, Predicted = Columns** (scikit-learn's default):\n- **Recall** of class $i$ = diagonal ÷ **row** sum (fraction of *actual* class $i$ caught).\n- **Precision** of class $i$ = diagonal ÷ **column** sum (fraction of *predicted* class $i$ that was right).",
      examTakeaway: "**R**ecall = **R**ow sum; **P**recision = **C**olumn sum (when True = Rows). Never compare raw diagonal counts alone without dividing!"
    }
  },
  {
    id: "s4-clf-p3-q6",
    source: "P3 Q6",
    marks: 2,
    type: "NAT",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "Output of f1_score? (round 2)",
    code: "y_true=[1,0,1,1,0,1]\ny_pred=[1,0,0,1,1,1]",
    codeLang: "python",
    correctValue: 0.75,
    tolerance: 0.01,
    answerDisplay: "0.75",
    unitHint: "Enter the F1 score rounded to 2 decimal places.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compare each pair `(y_true, y_pred)` index by index:\n- idx 0: `(1, 1)` → **TP**\n- idx 1: `(0, 0)` → **TN**\n- idx 2: `(1, 0)` → **FN**\n- idx 3: `(1, 1)` → **TP**\n- idx 4: `(0, 1)` → **FP**\n- idx 5: `(1, 1)` → **TP**\n\nCounts: `TP = 3`, `TN = 1`, `FP = 1`, `FN = 1`.\n- Precision: $P = \\frac{TP}{TP + FP} = \\frac{3}{4} = 0.75$\n- Recall: $R = \\frac{TP}{TP + FN} = \\frac{3}{4} = 0.75$\n- F1: $F_1 = \\frac{2PR}{P + R} = \\frac{2(0.75)(0.75)}{1.5} = \\mathbf{0.75}$",
      commonTraps: [
        "Reporting **accuracy** (`4/6 = 0.67`) instead of `f1_score` (`0.75`).",
        "Using `f1_score(..., average='macro')` instead of default `average='binary'` (for `pos_label=1`)."
      ],
      underlyingConcept: "Equivalently, $F_1 = \\frac{2\\,TP}{2\\,TP + FP + FN}$. Here $\\frac{2(3)}{6 + 1 + 1} = \\frac{6}{8} = 0.75$. This direct count formula is faster and avoids intermediate rounding errors!",
      examTakeaway: "Whenever $P = R$, $F_1$ equals that exact value. For speed, use $F_1 = \\frac{2\\,TP}{2\\,TP + FP + FN}$."
    }
  },
  {
    id: "s4-clf-p4-q14",
    source: "P4 Q14",
    marks: 4,
    type: "NAT",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "500 test samples: 90 true positives, 360 true negatives, 120 predicted positive, 100 actual positive. F1?",
    correctValue: 0.82,
    tolerance: 0.01,
    answerDisplay: "0.82",
    unitHint: "Enter the F1 score rounded to 2 decimal places.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Extract Precision and Recall directly from the totals:\n- `TP = 90`\n- `Predicted Positive = TP + FP = 120` → `FP = 30`\n- `Actual Positive = TP + FN = 100` → `FN = 10`\n- *(Check total: `90 + 360 + 30 + 10 = 490` — wait, `TP+TN+FP+FN` uses the stated totals `120` and `100` directly; notice `500` is unused distractor context!)*\n- Precision: $P = \\frac{90}{120} = 0.75$\n- Recall: $R = \\frac{90}{100} = 0.90$\n- F1: $$F_1 = \\frac{2 \\times 0.75 \\times 0.90}{0.75 + 0.90} = \\frac{1.35}{1.65} = \\frac{9}{11} \\approx 0.8182 \\approx \\mathbf{0.82}$$",
      commonTraps: [
        "Using the **arithmetic mean** $(0.75 + 0.90)/2 = 0.825$ instead of the **harmonic mean** `0.818` → rounds to `0.82`, be careful on tighter tolerances!",
        "Swapping Precision (`90/120`) and Recall (`90/100`) — note F1 is symmetric in P and R, so F1 is still `0.82`.",
        "Trying to include `TN = 360` in Precision, Recall, or F1 — **true negatives never appear** in any of those three metrics."
      ],
      underlyingConcept: "F1 is the **harmonic mean** of Precision and Recall, so it penalizes extreme imbalance between the two more strongly than an arithmetic mean. Using the direct formula: $F_1 = \\frac{2\\,TP}{\\text{Actual Pos} + \\text{Predicted Pos}} = \\frac{180}{100 + 120} = \\frac{180}{220} = \\frac{9}{11} \\approx 0.818$.",
      examTakeaway: "Shortcut: $F_1 = \\frac{2\\,TP}{\\text{Actual Pos} + \\text{Predicted Pos}}$. And remember `TN` is never used in Precision, Recall, or F1."
    }
  },
  {
    id: "s4-clf-p3-q13",
    source: "P3 Q13",
    marks: 2,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "What does this metric measure?",
    code: "m=(y_pred==1)&(y_test==1); n=(y_pred==1)&(y_test==0)\nreturn m.sum()/(m.sum()+n.sum())",
    codeLang: "python",
    options: [
      { key: "A", text: "Accuracy" },
      { key: "B", text: "Precision" },
      { key: "C", text: "Recall" },
      { key: "D", text: "F1" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Translate each boolean mask directly into confusion-matrix terminology:\n- `m = (y_pred == 1) & (y_test == 1)` → **True Positives (`TP`)**\n- `n = (y_pred == 1) & (y_test == 0)` → **False Positives (`FP`)**\n\nSo `m.sum() / (m.sum() + n.sum())` computes:\n$$\\frac{TP}{TP + FP} = \\mathbf{\\text{Precision}}$$",
      distractors: {
        "A": "Incorrect — Accuracy would compute `(TP + TN) / (TP + TN + FP + FN)` over all predictions, not just predicted positives.",
        "C": "Incorrect — Recall would have **False Negatives** `(y_pred==0) & (y_test==1)` in the denominator (`TP / (TP + FN)`), NOT False Positives.",
        "D": "Incorrect — F1 combines both Precision and Recall (`2*TP / (2*TP + FP + FN)`)."
      },
      underlyingConcept: "Precision answers: *\"Out of all instances the model **predicted as positive** (`y_pred == 1`), what fraction were actually positive?\"* Notice the denominator conditions on `y_pred == 1` (`TP + FP`), whereas Recall conditions on `y_test == 1` (`TP + FN`).",
      examTakeaway: "Denominator `TP + FP` (all **predicted** positives) = **Precision**. Denominator `TP + FN` (all **actual** positives) = **Recall**."
    }
  },
  {
    id: "s4-clf-p2-q9",
    source: "P2 Q9",
    marks: 4,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "A: In diagnosing highly fatal diseases, recall matters more than precision. R: High recall ensures fewer false positive predictions.",
    options: [
      { key: "A", text: "Both true, R explains A" },
      { key: "B", text: "Both true, R doesn't explain A" },
      { key: "C", text: "A true, R false" },
      { key: "D", text: "A false, R true" },
      { key: "E", text: "Both false" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **Assertion (A) is TRUE:** Missing a sick patient (a **false negative**) for a fatal disease can cost a life, so we prioritize maximizing **Recall** (sensitivity) to catch as many true positive cases as possible.\n- **Reason (R) is FALSE:** High recall reduces **false negatives (FN)**, NOT false positives (FP)! In fact, aggressively raising recall (lowering the classification threshold) typically *increases* false positives.",
      distractors: {
        "A": "Incorrect — R confuses false positives with false negatives, so R is false.",
        "B": "Incorrect — R is mathematically false, not true.",
        "D": "Incorrect — Reverses both truth values.",
        "E": "Incorrect — A is a classic, true medical-ML principle."
      },
      underlyingConcept: "Precision and Recall target opposite error types:\n- **High Precision** → few **False Positives** (`FP` in denominator: $TP/(TP+FP)$).\n- **High Recall** → few **False Negatives** (`FN` in denominator: $TP/(TP+FN)$).\nHigh recall says *nothing* about how many false positives occur.",
      examTakeaway: "Memorize the exact pairing: **Recall ↔ False Negatives**; **Precision ↔ False Positives**."
    }
  },
  {
    id: "s4-clf-p4-q22",
    source: "P4 Q22",
    marks: 3,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "Spam folder for phishing: minimize legitimate emails wrongly flagged. Which metric to prioritize?",
    options: [
      { key: "A", text: "Accuracy" },
      { key: "B", text: "Precision" },
      { key: "C", text: "Recall" },
      { key: "D", text: "F1-score" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Here, \"positive\" = phishing/spam email. Flagging a **legitimate** email as spam is a **False Positive (`FP`)**. To minimize False Positives, we maximize **Precision** $= \\frac{TP}{TP + FP}$ (ensuring that when the filter sends an email to Spam, it truly is spam).",
      distractors: {
        "A": "Incorrect — Spam datasets are typically imbalanced; Accuracy treats FP and FN equally and can look high even when many good emails are lost.",
        "C": "Incorrect — Recall minimizes **False Negatives** (letting phishing emails sneak into the inbox), NOT False Positives (blocking legitimate emails).",
        "D": "Incorrect — F1 weights Precision and Recall equally rather than specifically prioritizing the costlier False Positives described."
      },
      underlyingConcept: "Always map the business scenario onto the 2×2 error costs:\n1. Identify the positive class (here: Spam/Phishing).\n2. Identify the costly mistake described (\"legitimate email wrongly flagged as spam\" = predicted positive, actually negative = **FP**).\n3. Minimize `FP` → **Precision**; minimize `FN` → **Recall**.",
      examTakeaway: "Blocking good email = **False Positive** → prioritize **Precision**."
    }
  },
  {
    id: "s4-clf-p3-q4",
    source: "P3 Q4",
    marks: 1,
    type: "MSQ",
    topicId: "evaluation-metrics",
    subtopicId: "classification-metrics",
    prompt: "Which metrics appear in classification_report?",
    options: [
      { key: "A", text: "Accuracy" },
      { key: "B", text: "Mean Squared Error" },
      { key: "C", text: "F1 Score" },
      { key: "D", text: "Cross Entropy Loss" },
      { key: "E", text: "Recall" }
    ],
    correctAnswers: ["A", "C", "E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`sklearn.metrics.classification_report(y_true, y_pred)` prints per-class **precision**, **recall** (E), **f1-score** (C), and **support**, followed by summary rows for overall **accuracy** (A), **macro avg**, and **weighted avg**.",
      distractors: {
        "B": "Incorrect — Mean Squared Error (MSE) is a **regression** metric and never appears in `classification_report`.",
        "D": "Incorrect — Cross Entropy Loss (`log_loss`) requires predicted class *probabilities* (`y_proba`), whereas `classification_report` takes discrete predicted labels (`y_pred`)."
      },
      underlyingConcept: "Because `classification_report` only receives hard labels `(y_true, y_pred)`, it can only compute threshold-fixed discrete metrics derived from confusion-matrix counts — never probability-based metrics like ROC-AUC or log loss, and never regression errors.",
      examTakeaway: "`classification_report` shows **precision, recall, f1-score, support, accuracy, macro avg, weighted avg** — nothing else."
    }
  },

  /* =========================================================
     4.2 Regression, clustering metrics and leakage (6 Q)
     ========================================================= */
  {
    id: "s4-reg-p2-q6",
    source: "P2 Q6",
    marks: 3,
    type: "NAT",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "Output of r2_score? (2 decimals)",
    code: "y_true=[2,4,6,8,10]\ny_pred=[3,5,5,9,11]",
    codeLang: "python",
    correctValue: 0.875,
    tolerance: 0.01,
    answerDisplay: "0.88 (0.875)",
    unitHint: "Enter R² (0.88 or 0.875 accepted).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute `SSE` and `SST` step by step:\n- **Residuals** $(y_i - \\hat{y}_i)$: `[-1, -1, +1, -1, -1]`\n- **SSE** $= \\sum (y_i - \\hat{y}_i)^2 = 1 + 1 + 1 + 1 + 1 = \\mathbf{5}$\n- **Mean of $y_{\\text{true}}$**: $\\bar{y} = \\frac{2+4+6+8+10}{5} = \\mathbf{6}$\n- **SST** $= \\sum (y_i - \\bar{y})^2 = (-4)^2 + (-2)^2 + 0^2 + 2^2 + 4^2 = 16 + 4 + 0 + 4 + 16 = \\mathbf{40}$\n\n$$R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}} = 1 - \\frac{5}{40} = 1 - 0.125 = \\mathbf{0.875} \\approx \\mathbf{0.88}$$",
      commonTraps: [
        "Forgetting to subtract from `1` and answering `0.125` (`SSE/SST`).",
        "Dividing by `n = 5` for MSE (`1.0`) without dividing by variance (`8.0`) — note `1 - MSE/Var(y) = 1 - 1/8 = 0.875` gives the same answer!"
      ],
      underlyingConcept: "$R^2$ compares your model's squared error (`SSE`) against the naive baseline that always predicts the mean $\\bar{y}$ (`SST`). $R^2 = 1$ is perfect prediction, $R^2 = 0$ ties predicting $\\bar{y}$, and $R^2 < 0$ is *worse* than predicting $\\bar{y}$.",
      examTakeaway: "$R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$. Always double check the `1 - ...` step!"
    }
  },
  {
    id: "s4-reg-p1-q186",
    source: "P1 Q186",
    marks: 2,
    type: "NAT",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "Mean Absolute Error (2 decimals)",
    code: "y_true=[3,-0.5,2,7]\ny_pred=[2.5,0.0,2,8]",
    codeLang: "python",
    correctValue: 0.5,
    tolerance: 0.01,
    answerDisplay: "0.5",
    unitHint: "Enter the MAE value (rounded to 2 decimals).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute $|y_i - \\hat{y}_i|$ for each sample:\n- $|3 - 2.5| = 0.5$\n- $|-0.5 - 0.0| = 0.5$\n- $|2 - 2| = 0.0$\n- $|7 - 8| = 1.0$\n\nSum of absolute errors = $0.5 + 0.5 + 0 + 1.0 = 2.0$.\n$$\\text{MAE} = \\frac{2.0}{4} = \\mathbf{0.5}$$",
      commonTraps: [
        "Forgetting absolute value bars and canceling `+0.5` with `-0.5` and `-1.0` (`-0.5/4 = -0.125` — MAE can never be negative!).",
        "Squaring the errors (`MSE = (0.25 + 0.25 + 0 + 1)/4 = 0.375`) instead of taking absolute values."
      ],
      underlyingConcept: "MAE $= \\frac{1}{n}\\sum_{i=1}^n |y_i - \\hat{y}_i|$ measures average error magnitude in the exact units of the target variable and is more robust to large outliers than MSE/RMSE (which square errors).",
      examTakeaway: "Always take `abs()` of every error first — MAE is always $\\ge 0$."
    }
  },
  {
    id: "s4-reg-p2-q15",
    source: "P2 Q15",
    marks: 3,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "Which metric does this code compute?",
    code: "num = np.var(y_true - y_pred); den = np.var(y_true); metric = 1 - num/den",
    codeLang: "python",
    options: [
      { key: "A", text: "Recall" },
      { key: "B", text: "R2" },
      { key: "C", text: "Explained Variance Score" },
      { key: "D", text: "Silhouette" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "The exact formula for `sklearn.metrics.explained_variance_score` is:\n$$\\text{EVS}(y, \\hat{y}) = 1 - \\frac{\\mathrm{Var}(y - \\hat{y})}{\\mathrm{Var}(y)}$$\nBecause `np.var(y_true - y_pred)` subtracts the **mean error**, EVS ignores any constant additive bias (e.g., if `y_pred = y_true + 100`, `Var(error) = 0`, so `EVS = 1.0`!).",
      distractors: {
        "A": "Incorrect — Recall is a classification metric (`TP/(TP+FN)`), unrelated to variance of residuals.",
        "B": "Incorrect — Classic trap! $R^2 = 1 - \\frac{\\text{mean}((y - \\hat{y})^2)}{\\mathrm{Var}(y)}$ uses the **mean squared error** (uncentered), NOT `np.var(y - y_pred)`. So if `y_pred = y_true + 100`, $R^2$ becomes strongly negative while EVS stays `1.0`. They match *only* when the mean residual is zero.",
        "D": "Incorrect — Silhouette score evaluates unsupervised clustering compactness vs separation using pairwise distances."
      },
      underlyingConcept: "Note the identity: $\\text{MSE}(e) = \\mathrm{Var}(e) + (\\mathbb{E}[e])^2$. Thus $R^2$ penalizes **both** error spread and systematic bias, whereas **Explained Variance Score** measures only how much of $y$'s variance is tracked by $\\hat{y}$, ignoring constant offset bias.",
      examTakeaway: "`1 - Var(error)/Var(y)` = **Explained Variance Score**. `1 - SSE/SST` (or `1 - MSE/Var(y)`) = **$R^2$**."
    }
  },
  {
    id: "s4-reg-p4-q16",
    source: "P4 Q16",
    marks: 2,
    type: "MSQ",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "Which metrics have a lower bound of 0?",
    options: [
      { key: "A", text: "Accuracy" },
      { key: "B", text: "F1-Score" },
      { key: "C", text: "R2-Score" },
      { key: "D", text: "Mean_Squared_Error" },
      { key: "E", text: "Precision" }
    ],
    correctAnswers: ["A", "B", "D", "E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Accuracy:** Bounded in `[0, 1]` → lower bound `0`.\n- **(B) F1-Score:** Bounded in `[0, 1]` → lower bound `0`.\n- **(D) Mean Squared Error:** Average of squared residuals $\\ge 0$ → range `[0, +∞)`, lower bound `0`.\n- **(E) Precision:** Bounded in `[0, 1]` → lower bound `0`.",
      distractors: {
        "C": "Incorrect — **$R^2$ Score** has range **`(-∞, 1]`**! Whenever a regression model makes worse squared errors than simply predicting the constant target mean $\\bar{y}$, `SSE > SST`, so $R^2 = 1 - \\text{SSE}/\\text{SST} < 0$."
      },
      underlyingConcept: "Students often assume $R^2 \\in [0, 1]$ because it's called \"the square of correlation $r$\". That holds only for **in-sample OLS linear regression with an intercept**. On held-out test sets, regularized models, or models without intercepts, $R^2$ can be arbitrarily negative.",
      examTakeaway: "`R2-Score` and `Explained Variance` have **no lower bound** (can be negative, `(-∞, 1]`). `Silhouette` is `[-1, 1]`. Accuracy/Precision/Recall/F1 are `[0, 1]`; MAE/MSE/RMSE are `[0, ∞)`."
    }
  },
  {
    id: "s4-reg-p4-q31",
    source: "P4 Q31",
    marks: 2,
    type: "MCQ",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "R2 = 0.98 on test set, but a feature contained next day's sales. Conclusion?",
    options: [
      { key: "A", text: "Low bias" },
      { key: "B", text: "Captured seasonality" },
      { key: "C", text: "Evaluation unreliable due to data leakage" },
      { key: "D", text: "Underfit" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "When predicting today's/tomorrow's sales, **next day's sales** will not exist at prediction time. Including future information as an input feature is a textbook case of **target / temporal data leakage**, artificially inflating the test $R^2$ to `0.98` and rendering the evaluation completely unreliable in production.",
      distractors: {
        "A": "Incorrect — While the leaked score looks accurate, you cannot diagnose true bias/generalization from a leaked evaluation.",
        "B": "Incorrect — Seasonality refers to valid historical repeating patterns (month, day-of-week, lagged past sales), NOT peeking into future target values.",
        "D": "Incorrect — Underfitting produces low scores on both train and test, not an inflated `0.98`."
      },
      underlyingConcept: "Data leakage takes two common forms:\n1. **Preprocessing leakage:** fitting scalers/imputers/selectors before `train_test_split`.\n2. **Feature / target leakage:** feeding a feature derived from the target or from the **future** that wouldn't be known at inference time.\nWhen a score looks \"too good to be true\" (like `R² = 0.98`), audit features for leakage first!",
      examTakeaway: "Any feature unavailable at **real-world prediction time** causes **data leakage** and invalidates test metrics."
    }
  },
  {
    id: "s4-reg-p3-q18",
    source: "P3 Q18",
    marks: 1,
    type: "MSQ",
    topicId: "evaluation-metrics",
    subtopicId: "regression-clustering-leakage",
    prompt: "Which can evaluate K-Means outputs?",
    options: [
      { key: "A", text: "Negative MAE" },
      { key: "B", text: "Silhouette Score" },
      { key: "C", text: "F1 Score" },
      { key: "D", text: "R2 Score" },
      { key: "E", text: "Inertia" }
    ],
    correctAnswers: ["B", "E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "K-Means is **unsupervised** (no ground-truth labels `y`). Therefore we use **internal clustering metrics**:\n- **(B) Silhouette Score:** Measures how similar a point is to its own cluster vs the nearest other cluster (`[-1, 1]`, higher is better).\n- **(E) Inertia:** Within-cluster sum of squared distances to assigned centroids (`model.inertia_`, lower is better).",
      distractors: {
        "A": "Incorrect — `neg_mean_absolute_error` requires continuous ground-truth regression targets `y_true`.",
        "C": "Incorrect — `F1 Score` is a supervised **classification** metric requiring true class labels (cluster IDs like `0, 1, 2` are arbitrary permutations!).",
        "D": "Incorrect — `R2 Score` is a supervised **regression** metric requiring continuous ground-truth `y_true`."
      },
      underlyingConcept: "Clustering evaluation splits into:\n- **Internal metrics** (no true labels needed): Silhouette Score, Inertia/WCSS, Davies-Bouldin Index, Calinski-Harabasz Index.\n- **External metrics** (only when true labels exist for benchmarking): Adjusted Rand Index (ARI), Normalized Mutual Information (NMI) — permutation-invariant unlike accuracy/F1!",
      examTakeaway: "Unsupervised K-Means → **Silhouette Score** & **Inertia** (never MAE, R², or F1!)."
    }
  },

  /* =========================================================
     SECTION 5: TUNING, CV AND PIPELINES
     5.1 Cross-validation and grid search (7 Q)
     ========================================================= */
  {
    id: "s5-cv-p1-q171",
    source: "P1 Q171",
    marks: 2,
    type: "MCQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "Leave-One-Out CV with 1000 samples. How many models are trained?",
    code: "cross_val_score(lin_reg, X, y, cv=LeaveOneOut())",
    codeLang: "python",
    options: [
      { key: "A", text: "1000" },
      { key: "B", text: "100" },
      { key: "C", text: "99" },
      { key: "D", text: "999" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Leave-One-Out Cross-Validation (`LOOCV`) is K-Fold CV with $k = n$. For $n = 1000$ samples, each individual sample serves as the 1-sample validation set **once**, while the remaining `999` samples form the training set. Hence **`1000`** separate models are trained.",
      distractors: {
        "B": "Incorrect — `100` would correspond to `KFold(n_splits=100)` (leaving 10 samples out per fold), not Leave-One-Out.",
        "C": "Incorrect — Off-by-one mistake on a 100-fold split.",
        "D": "Incorrect — `999` is the number of **training samples per fold**, NOT the number of models trained! There are `1000` folds, so `1000` models."
      },
      underlyingConcept: "LOOCV gives nearly unbiased generalization estimates (training on $n-1$ samples each time), and is deterministic (no random shuffling). Its downside is high computation cost ($n$ model fits) and potentially high variance across estimates.",
      examTakeaway: "LOOCV on $n$ samples: **`n` models trained**, each on **`n - 1` training samples** and **`1` test sample**."
    }
  },
  {
    id: "s5-cv-p2-q2",
    source: "P2 Q2",
    marks: 5,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "cross_val_score(LogisticRegression(), X, y, cv=5) with 10 samples. Which are correct?",
    code: "X = np.arange(20).reshape(10,2)",
    codeLang: "python",
    options: [
      { key: "A", text: "Each fold: 8 train, 2 test" },
      { key: "B", text: "Accuracy computed on training set" },
      { key: "C", text: "cv=2: each fold has 5 test samples" },
      { key: "D", text: "cross_val_score normalizes features" }
    ],
    correctAnswers: ["A", "C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** `10` samples split evenly across `cv=5` folds gives `10 / 5 = 2` test samples and `10 - 2 = 8` training samples in every fold.\n- **(C) Correct:** Changing to `cv=2` splits `10` samples into two folds of `10 / 2 = 5` test samples (and `5` training samples) each.",
      distractors: {
        "B": "Incorrect — `cross_val_score` fits on the training portion of each fold and evaluates the score strictly on the **held-out validation/test fold** (to return training scores too, you'd need `cross_validate(..., return_train_score=True)`).",
        "D": "Incorrect — `cross_val_score` performs **zero** preprocessing or scaling automatically. You must wrap `StandardScaler()` inside a `Pipeline`."
      },
      underlyingConcept: "Note that `np.arange(20).reshape(10, 2)` creates a matrix of `10` rows (samples) and `2` columns (features). Always inspect `X.shape[0]` for sample count — `20` is total entries, not sample count!",
      examTakeaway: "Fold test size = $n / k$, train size = $n - n/k$. `cross_val_score` evaluates held-out folds and never scales features automatically."
    }
  },
  {
    id: "s5-cv-p2-q7",
    source: "P2 Q7",
    marks: 4,
    type: "NAT",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "GridSearchCV(DecisionTree, cv=4). How many times is the tree trained (ignore refit)?",
    code: "max_depth: [None,5,10] min_samples_split: [2,4]",
    codeLang: "text",
    correctValue: 24,
    tolerance: 0.01,
    answerDisplay: "24",
    unitHint: "Enter the integer total number of CV fits (excluding refit).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Count total hyperparameter combinations (Cartesian product) and multiply by number of CV folds:\n- `max_depth` has **3** choices (`None, 5, 10`)\n- `min_samples_split` has **2** choices (`2, 4`)\n- Combinations = $3 \\times 2 = \\mathbf{6}$\n- CV folds = **4**\n\nTotal fits (ignoring refit) = $6 \\times 4 = \\mathbf{24}$.\n*(Note: with default `refit=True`, sklearn performs 1 extra fit of the best combination on the full training set, making 25 total fits — the prompt explicitly says ignore refit.)*",
      commonTraps: [
        "Adding choices (`3 + 2 = 5`, giving `5 × 4 = 20`) instead of multiplying (`3 × 2 = 6`).",
        "Adding `+1` for refit (`25`) even though the question explicitly instructs `(ignore refit)`."
      ],
      underlyingConcept: "`GridSearchCV` performs an exhaustive Cartesian product search across every parameter value list, evaluating each candidate via `cv`-fold cross-validation. Its runtime grows exponentially with the number of tuned hyperparameters.",
      examTakeaway: "Fits = $(\\prod |P_j|) \\times k$ (plus `1` only if final `refit` is explicitly asked to be included)."
    }
  },
  {
    id: "s5-cv-p1-q193",
    source: "P1 Q193",
    marks: 1,
    type: "NAT",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "GridSearchCV(RandomForestRegressor, cv=5); n_estimators [20,50,100], criterion [A,B], max_depth [5,10,20]. How many models are fit?",
    correctValue: 90,
    tolerance: 0.01,
    answerDisplay: "90",
    unitHint: "Enter the integer number of CV model fits.",
    needsVerification: true,
    verificationNote: "In the question snippet, `criterion [A, B]` represents 2 valid regression criteria (e.g. `'squared_error'`, `'absolute_error'`). Official key counts CV fits only (`3×2×3×5 = 90`), not counting the final `refit=True` fit (`91`).",
    explanation: {
      whyCorrect: "Multiply the lengths of all hyperparameter lists by the number of CV folds:\n- `n_estimators`: **3** values (`20, 50, 100`)\n- `criterion`: **2** valid regression values (`A, B`, e.g. `'squared_error'`, `'absolute_error'`)\n- `max_depth`: **3** values (`5, 10, 20`)\n- Total combinations = $3 \\times 2 \\times 3 = \\mathbf{18}$\n- CV folds = **5**\n\nTotal CV fits = $18 \\times 5 = \\mathbf{90}$.",
      commonTraps: [
        "Adding `+1` for `refit=True` (`91`) when past exam keys typically count `combos × cv = 90` unless specified.",
        "Adding parameter lengths (`3 + 2 + 3 = 8`, giving `40`) instead of multiplying.",
        "Multiplying by `n_estimators` values (`20, 50, 100`) instead of counting *how many* candidate choices (`3`)."
      ],
      underlyingConcept: "Be mindful of the wording: **\"models are fit\"** asks for `GridSearchCV` estimator fits (`18 × 5 = 90`), NOT the total number of individual decision trees inside all Random Forests (which would be far larger: `(20+50+100) × 2 × 3 × 5 = 5,100` trees!).",
      examTakeaway: "`combos × cv = (3 × 2 × 3) × 5 = 90`. Always check whether a question asks for **models fit** vs **trees trained**, and note `refit=True` nuance."
    }
  },
  {
    id: "s5-cv-p3-q10",
    source: "P3 Q10",
    marks: 2,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "Which statements about GridSearchCV are correct?",
    options: [
      { key: "A", text: "best_score_ is mean CV score" },
      { key: "B", text: "best_score_ is max CV score across folds" },
      { key: "C", text: "A has 3 values, B has 4: 7 combinations" },
      { key: "D", text: "A has 3 values, B has 4: 12 combinations" },
      { key: "E", text: "Only R2 and MSE allowed for regression" }
    ],
    correctAnswers: ["A", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** `grid.best_score_` reports the **mean** cross-validated score (averaged across all `cv` folds) achieved by `best_estimator_`.\n- **(D) Correct:** A grid search forms the **Cartesian product** of parameter lists: $3 \\times 4 = \\mathbf{12}$ distinct combinations.",
      distractors: {
        "B": "Incorrect — `best_score_` is the **mean** across folds, never the single luckiest fold's maximum.",
        "C": "Incorrect — Adds instead of multiplying (`3 + 4 = 7` vs `3 × 4 = 12`).",
        "E": "Incorrect — Scikit-learn supports many regression scorers including `'r2'`, `'neg_mean_squared_error'`, `'neg_root_mean_squared_error'`, `'neg_mean_absolute_error'`, `'explained_variance'`, `'neg_median_absolute_error'`, and custom callables via `make_scorer`."
      },
      underlyingConcept: "Inside `grid.cv_results_`, every combination records `split0_test_score`, ..., `split{k-1}_test_score`, and `mean_test_score`. `best_score_` is simply the highest `mean_test_score` across all combinations.",
      examTakeaway: "`best_score_` = **mean** CV score of the winner; grid size = **product** of list lengths."
    }
  },
  {
    id: "s5-cv-p1-q192",
    source: "P1 Q192",
    marks: 2,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "Which scoring metrics can be given to GridSearchCV for a RandomForestRegressor?",
    options: [
      { key: "A", text: "entropy" },
      { key: "B", text: "r2" },
      { key: "C", text: "weighted_f1" },
      { key: "D", text: "neg_mean_absolute_error" }
    ],
    correctAnswers: ["B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`RandomForestRegressor` predicts continuous numbers, so `GridSearchCV(scoring=...)` requires a valid **regression** scorer string:\n- **(B) Correct:** `'r2'` is the coefficient of determination (higher is better).\n- **(D) Correct:** `'neg_mean_absolute_error'` is the negated MAE (higher is better, matching sklearn's maximization convention).",
      distractors: {
        "A": "Incorrect — `'entropy'` is a **split criterion** hyperparameter for `DecisionTreeClassifier` / `RandomForestClassifier`, NOT a scoring string (and not even used by regressors!).",
        "C": "Incorrect — F1 is a **classification** metric (and the valid sklearn scoring string for weighted F1 is `'f1_weighted'`, not `'weighted_f1'`)."
      },
      underlyingConcept: "In scikit-learn, **all** `scoring` strings follow the *\"greater is better\"* convention. Therefore loss/error metrics are prefixed with `neg_` (e.g., `'neg_mean_squared_error'`, `'neg_mean_absolute_error'`, `'neg_root_mean_squared_error'`).",
      examTakeaway: "Regression scorers: `'r2'`, `'neg_mean_absolute_error'`, `'neg_mean_squared_error'`, `'neg_root_mean_squared_error'`. Never pass a classifier metric or a split `criterion`!"
    }
  },
  {
    id: "s5-cv-p3-q22",
    source: "P3 Q22",
    marks: 1,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "cv-gridsearch",
    prompt: "Which are hyperparameters?",
    options: [
      { key: "A", text: "intercept_ in LinearRegression" },
      { key: "B", text: "degree in PolynomialFeatures" },
      { key: "C", text: "n_neighbors in Ridge" },
      { key: "D", text: "min_samples_split in DecisionTreeClassifier" }
    ],
    correctAnswers: ["B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Hyperparameters are configuration choices passed **before** calling `.fit()`:\n- **(B) Correct:** `degree` is a hyperparameter of `PolynomialFeatures(degree=...)`.\n- **(D) Correct:** `min_samples_split` is a hyperparameter of `DecisionTreeClassifier(min_samples_split=...)`.",
      distractors: {
        "A": "Incorrect — The trailing underscore (`_`) in `intercept_` is scikit-learn's universal convention for a **learned parameter** estimated from data during `.fit()`, NOT a hyperparameter.",
        "C": "Incorrect — `Ridge` is a linear regression model regularized by `alpha`. It has **no** `n_neighbors` hyperparameter (that belongs to KNN estimators)."
      },
      underlyingConcept: "Scikit-learn's clean naming convention makes distinguishing parameters vs hyperparameters effortless:\n- **Hyperparameters:** passed to `__init__(...)` before training (no trailing underscore).\n- **Learned parameters / fitted attributes:** created during `.fit(...)` (always end in a **single trailing underscore `_`**, e.g. `coef_`, `intercept_`, `mean_`, `classes_`).",
      examTakeaway: "Trailing underscore `_` = **learned parameter**, NOT a hyperparameter. Also verify the hyperparameter actually exists on that estimator!"
    }
  },

  /* =========================================================
     5.2 Pipelines and leakage (6 Q)
     ========================================================= */
  {
    id: "s5-pipe-p3-q21",
    source: "P3 Q21",
    marks: 1,
    type: "MCQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Tune the degree of PolynomialFeatures inside a Pipeline. What goes in the blank?",
    code: "Pipeline([('poly',PolynomialFeatures()),('sgd',SGDRegressor())])\nparam_grid=[{______ : [2,3,4,5,6,7,8,9]}]",
    codeLang: "python",
    options: [
      { key: "A", text: "'degree'" },
      { key: "B", text: "'PolynomialFeatures_degree'" },
      { key: "C", text: "'sgd__degree'" },
      { key: "D", text: "'poly__degree'" }
    ],
    correctAnswers: ["D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "To address a hyperparameter of a step inside a scikit-learn `Pipeline`, use the exact syntax **`<step_name>__<param_name>`** (with a **double underscore `__`**). Here the step tuple is `('poly', PolynomialFeatures())` and the parameter is `degree`, giving **`'poly__degree'`**.",
      distractors: {
        "A": "Incorrect — Bare `'degree'` looks for a parameter named `degree` directly on the `Pipeline` object itself, raising `ValueError: Invalid parameter 'degree'`.",
        "B": "Incorrect — Uses the class name instead of the custom step name `'poly'`, AND uses a **single** underscore instead of a double underscore `__`.",
        "C": "Incorrect — Targets step `'sgd'` (`SGDRegressor`), which does not have a `degree` parameter."
      },
      underlyingConcept: "Nested estimator parameter routing in sklearn always joins levels with double underscores (`__`). For example, inside a `Pipeline` containing a `ColumnTransformer` named `'prep'` with a sub-step named `'num'` containing `'imputer'`, the key would be `'prep__num__imputer__strategy'`.",
      examTakeaway: "`<step_name>__<parameter>` — **exact tuple name** + **double underscore `__`** + **param name**."
    }
  },
  {
    id: "s5-pipe-p3-q2",
    source: "P3 Q2",
    marks: 1,
    type: "MCQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Identify the error in the code.",
    code: "model = Pipeline([('poly',PolynomialFeatures(degree=2,include_bias=False)),('scaler',StandardScaler()),('lr',LinearRegression())])\nmodel.fit_transform(X, y)",
    codeLang: "python",
    options: [
      { key: "A", text: "include_bias must be True" },
      { key: "B", text: "Should use MinMaxScaler" },
      { key: "C", text: "fit_transform should be fit" },
      { key: "D", text: "predict should be predict_proba" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "A `Pipeline` exposes `fit_transform()` **only** if its **final step** implements `transform()` (or `fit_transform()`). Here the final step is `LinearRegression()`, which is a predictor — it has `fit()` and `predict()`, NOT `transform()`. Calling `model.fit_transform(X, y)` raises `AttributeError: 'LinearRegression' object has no attribute 'transform'`. It must be **`model.fit(X, y)`**.",
      distractors: {
        "A": "Incorrect — `include_bias=False` is actually *preferred* before `LinearRegression()`, because `LinearRegression` fits its own intercept by default (`fit_intercept=True`).",
        "B": "Incorrect — `StandardScaler()` is a completely valid transformer before `LinearRegression()`, with no requirement to use `MinMaxScaler()`.",
        "D": "Incorrect — `predict` is not even called in the snippet, and `LinearRegression` (regression) has no `predict_proba` method."
      },
      underlyingConcept: "Pipeline API delegation rule: intermediate steps must implement `fit` + `transform`. The final step only needs `fit`, and whichever methods (`predict`, `predict_proba`, `transform`, `score`) exist on the final step become available on the `Pipeline`.",
      examTakeaway: "Calling `.fit_transform()` on a `Pipeline` ending in a classifier/regressor ALWAYS fails — use **`.fit(X, y)`**."
    }
  },
  {
    id: "s5-pipe-p2-q7",
    source: "P2 Q7",
    marks: 4,
    type: "MCQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Pipeline(StandardScaler, LinearRegression) inside GridSearchCV (cv=5). Which is true?",
    options: [
      { key: "A", text: "Scaler fit once on all X_train before CV" },
      { key: "B", text: "Scaling parameters recomputed independently in each CV fold" },
      { key: "C", text: "GridSearchCV leaks data" },
      { key: "D", text: "Scaling applied after selecting best model" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Because `StandardScaler` is placed **inside** the `Pipeline` passed to `GridSearchCV`, scikit-learn clones and calls `pipe.fit(X_fold_train, y_fold_train)` independently on every single fold. Therefore, the scaler's `mean_` and `scale_` are recomputed strictly from that fold's training split and only `.transform()` is called on the fold's validation split — completely preventing data leakage.",
      distractors: {
        "A": "Incorrect — Fitting the scaler once on all `X_train` before CV is the **manual leaky workflow** that `Pipeline` specifically eliminates!",
        "C": "Incorrect — `GridSearchCV` does **not** leak data when preprocessing steps are enclosed inside the `Pipeline`.",
        "D": "Incorrect — Scaling happens *during* every CV fold evaluation, before the best model is selected."
      },
      underlyingConcept: "The golden rule of leak-free cross-validation: **any step that learns statistics from data** (imputers, scalers, encoders, PCA, feature selectors, vectorizers) belongs **inside** the `Pipeline` passed to CV/GridSearchCV.",
      examTakeaway: "Scaler **inside** Pipeline + GridSearchCV = refit freshly on every training fold → **no data leakage**."
    }
  },
  {
    id: "s5-pipe-p1-q181",
    source: "P1 Q181",
    marks: 2,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Advantages of caching (memory parameter in Pipeline)?",
    options: [
      { key: "A", text: "Avoids recomputing intermediate results" },
      { key: "B", text: "Reduces time for repeated pipeline runs with same params and data" },
      { key: "C", text: "Reduces memory by deleting intermediates" },
      { key: "D", text: "Faster hyperparameter tuning when transformations reused" },
      { key: "E", text: "Guarantees higher accuracy" }
    ],
    correctAnswers: ["A", "B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Passing `memory='/path/to/cache'` (or a `joblib.Memory` object) caches fitted intermediate transformers to disk:\n- **(A) Correct:** Saves fitted transformers so identical intermediate outputs are loaded from cache instead of recomputed.\n- **(B) Correct:** Significantly cuts wall-clock time on repeated fits with identical data and transformer parameters.\n- **(D) Correct:** Especially valuable during `GridSearchCV` when tuning only the *final* estimator (e.g. `C` or `alpha`), letting expensive preprocessing steps run once per fold instead of once per parameter combo.",
      distractors: {
        "C": "Incorrect — Caching **stores** intermediate results (using *more* disk space) to save CPU time; it does not delete intermediates to save RAM.",
        "E": "Incorrect — Caching returns mathematically identical outputs — it affects **runtime**, never model accuracy."
      },
      underlyingConcept: "Despite its parameter name `memory`, `Pipeline(memory=...)` refers to `joblib.Memory` **disk caching** (memoization). It creates a classic time-space trade-off: extra disk storage for faster repeated fits, with zero effect on predictions.",
      examTakeaway: "`Pipeline(memory=...)` trades **disk space for speed** during repeated/grid-search fits — zero effect on accuracy."
    }
  },
  {
    id: "s5-pipe-p4-q17",
    source: "P4 Q17",
    marks: 3,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Pipeline and make_pipeline: correct statements?",
    options: [
      { key: "A", text: "Intermediate steps must implement fit and transform" },
      { key: "B", text: "Final estimator only needs fit" },
      { key: "C", text: "make_pipeline needs explicit step names like Pipeline" },
      { key: "D", text: "Pipeline exposes the interface of its last step" }
    ],
    correctAnswers: ["A", "B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** Every non-final step must transform data for the next step, so it must implement both `fit` and `transform` (or `fit_transform`).\n- **(B) Correct:** The last step receives transformed features and does not feed another step, so it only needs `fit`.\n- **(D) Correct:** The `Pipeline` dynamically exposes the API of its final estimator (`predict`, `predict_proba`, `decision_function`, `transform`, `score`, etc.).",
      distractors: {
        "C": "Incorrect — The whole point of `make_pipeline(StandardScaler(), Ridge())` is that it **automatically** names steps using lowercased class names (`'standardscaler'`, `'ridge'`), whereas `Pipeline([('scaler', ...), ...])` requires explicit names."
      },
      underlyingConcept: "Think of `make_pipeline` as syntactic sugar over `Pipeline`. Internally, `make_pipeline(A(), B())` simply constructs `Pipeline([('a', A()), ('b', B())])` — both behave identically during `fit`, `predict`, and `GridSearchCV`.",
      examTakeaway: "`Pipeline` = explicit `(name, estimator)` tuples; `make_pipeline` = automatic lowercase class names."
    }
  },
  {
    id: "s5-pipe-p4-q26",
    source: "P4 Q26",
    marks: 4,
    type: "MSQ",
    topicId: "tuning-cv-pipelines",
    subtopicId: "pipelines-leakage",
    prompt: "Find the errors.",
    code: "preprocessor = ColumnTransformer([('scale', StandardScaler, num_cols)]) # Line1\npipe = Pipeline([('preprocess',preprocessor),('classifier',LogisticRegression())]) # Line2\npipe.fit(X_train, X_test) # Line3",
    codeLang: "python",
    options: [
      { key: "A", text: "No errors" },
      { key: "B", text: "Line1" },
      { key: "C", text: "Line2" },
      { key: "D", text: "Line3" }
    ],
    correctAnswers: ["B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(B) Line1 has an error:** `StandardScaler` is passed as the **class itself** instead of an **instantiated object** `StandardScaler()` (missing parentheses `()`). `ColumnTransformer` expects a fitted-capable instance.\n- **(D) Line3 has an error:** `pipe.fit(X_train, X_test)` passes the test features `X_test` as the target labels `y`! Supervised training must call **`pipe.fit(X_train, y_train)`**.",
      distractors: {
        "A": "Incorrect — There are two clear bugs on Line 1 and Line 3.",
        "C": "Incorrect — Line 2 is completely valid: both `preprocessor` (an instantiated `ColumnTransformer` implementing `fit`/`transform`) and `LogisticRegression()` (an instantiated estimator) are passed in proper `(name, estimator)` tuples."
      },
      underlyingConcept: "Two classic exam debugging traps in sklearn pipelines:\n1. **Missing `()`** when instantiating estimators inside `Pipeline` / `ColumnTransformer`.\n2. **Wrong arguments to `.fit()`**: `.fit(X_train, y_train)` trains on `(features, labels)` — NEVER pass `X_test` or `y_test` into `.fit()`!",
      examTakeaway: "Audit every line of sklearn code for: **(1) missing `()`** on classes, **(2) `(X_train, y_train)`** in `fit()`."
    }
  }
]);
