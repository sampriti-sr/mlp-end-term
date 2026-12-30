window.END_TERM_QUESTIONS = (window.END_TERM_QUESTIONS || []).concat([
  /* =========================================================
     SECTION 3: MODEL BUILDING
     3.1 Linear models, SGD and regularisation (7 Q)
     ========================================================= */
  {
    id: "s3-lin-p1-q172",
    source: "P1 Q172",
    marks: 2,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "Large, dense dataset with both n_samples and n_features large. Which solver does solver='auto' most likely choose (Ridge)?",
    options: [
      { key: "A", text: "cholesky" },
      { key: "B", text: "sag" },
      { key: "C", text: "lsqr" },
      { key: "D", text: "sparse_cg" }
    ],
    correctAnswers: ["B"],
    needsVerification: true,
    verificationNote: "KEY CONFLICT DETECTED: The past exam quiz key marks (B) `sag`. However, in scikit-learn's actual `Ridge(solver='auto')` implementation, dense NumPy arrays select **`cholesky` (A)** (or `svd` if Cholesky fails), regardless of `n_samples`/`n_features` size! Verified in scikit-learn 1.9.1 (`Ridge(solver='auto').fit(X_dense, y).solver_ == 'cholesky'`). Confirm with the paper setter.",
    explanation: {
      whyCorrect: "The official quiz key selects **(B) `sag`** (Stochastic Average Gradient) with the rationale that iterative stochastic solvers scale better when both `n_samples` and `n_features` are large.\n\n*Important sklearn documentation reality check:* In actual scikit-learn source code, `Ridge(solver='auto')` picks **`cholesky` (A)** for ordinary **dense** arrays and **`sparse_cg` (D)** for sparse matrices (it does *not* automatically switch to `sag` based on size; you must pass `solver='sag'` or `solver='saga'` explicitly).",
      distractors: {
        "A": "Incorrect per the quiz key (though **actually correct in real scikit-learn**!): `Ridge(solver='auto')` selects `cholesky` for standard dense floating-point arrays by default.",
        "C": "Incorrect — `lsqr` is an iterative least-squares solver intended primarily for sparse/very large linear systems when explicitly chosen (not picked automatically by `solver='auto'` for dense arrays).",
        "D": "Incorrect — `sparse_cg` is automatically selected when the input matrix `X` is **sparse** (`scipy.sparse`), whereas this question explicitly describes a **dense** dataset."
      },
      underlyingConcept: "Closed-form solvers like `cholesky` solve $(X^\\top X + \\alpha I)\\beta = X^\\top y$ exactly in $O(n p^2 + p^3)$ time — great when $p$ is moderate, expensive when both $n$ and $p$ are huge. Iterative solvers (`sag`, `saga`, `lsqr`, `sparse_cg`) reduce per-iteration cost on massive datasets, which is why practitioners *manually* switch to `sag`/`lsqr` even though `auto` defaults to `cholesky` on dense arrays.",
      examTakeaway: "Remember both facts: the **past paper key says (B) `sag`**, while actual **sklearn `Ridge(solver='auto')` picks `cholesky` for dense data** and `sparse_cg` for sparse data."
    }
  },
  {
    id: "s3-lin-p1-q182",
    source: "P1 Q182",
    marks: 2,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "SGDRegressor(learning_rate='adaptive', eta0=0.01). Which statements are correct?",
    options: [
      { key: "A", text: "Learning rate stays constant while training loss keeps decreasing" },
      { key: "B", text: "If loss doesn't improve, learning rate is divided by 5" },
      { key: "C", text: "Training terminates as soon as learning rate < 1e-6" },
      { key: "D", text: "Always converges faster than 'invscaling'" }
    ],
    correctAnswers: ["A", "B", "C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "According to scikit-learn's `SGDRegressor` documentation for `learning_rate='adaptive'`:\n- **(A) Correct:** The learning rate stays constant at `eta0` (`0.01`) as long as training loss keeps decreasing (improving by at least `tol`).\n- **(B) Correct:** When the loss fails to improve for `n_iter_no_change` consecutive epochs (default `5`), the current learning rate is **divided by 5**.\n- **(C) Correct:** Once the learning rate shrinks below `1e-6`, optimization terminates early.",
      distractors: {
        "D": "Incorrect — Convergence speed depends strongly on dataset geometry, scaling, and `eta0`. Neither `'adaptive'` nor `'invscaling'` is guaranteed to **always** converge faster than the other."
      },
      underlyingConcept: "Compare SGD learning-rate schedules in scikit-learn:\n- `'constant'`: $\\eta = \\eta_0$ every step.\n- `'invscaling'` (default for `SGDRegressor`): $\\eta_t = \\frac{\\eta_0}{t^{\\text{power\\_t}}}$.\n- `'optimal'`: computed from regularization strength $\\alpha$.\n- `'adaptive'`: acts like a step-decay plateau scheduler — stays flat while loss improves, divides by `5` after `n_iter_no_change` stagnant epochs, and stops when $\\eta < 10^{-6}$.",
      examTakeaway: "`learning_rate='adaptive'` = keep `eta0` → divide by **5** on plateau (`n_iter_no_change`) → stop when **LR < 1e-6**."
    }
  },
  {
    id: "s3-lin-p1-q185",
    source: "P1 Q185",
    marks: 1,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "How to disable early stopping in SGDRegressor?",
    options: [
      { key: "A", text: "SGDRegressor(early_stopping=False)" },
      { key: "B", text: "SGDRegressor(stop_early=False)" },
      { key: "C", text: "SGDRegressor(tol=None)" },
      { key: "D", text: "SGDRegressor(disable_stop=True)" }
    ],
    correctAnswers: ["A", "C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`SGDRegressor` has **two** distinct early-termination mechanisms:\n- **(A) Correct:** `early_stopping=False` (default) disables stopping based on a held-out validation split.\n- **(C) Correct:** `tol=None` disables the training-loss-improvement stopping criterion (`loss > best_loss - tol` for `n_iter_no_change` epochs), forcing SGD to run all `max_iter` epochs.",
      distractors: {
        "B": "Incorrect — `stop_early` is not a valid parameter of `SGDRegressor` and raises `TypeError`.",
        "D": "Incorrect — `disable_stop` is not a valid parameter of `SGDRegressor` and raises `TypeError`."
      },
      underlyingConcept: "Students frequently set only `early_stopping=False` and wonder why `SGDRegressor` still stops before `max_iter=1000`. That happens because the default `tol=1e-3` triggers training-loss convergence stopping independently of validation-based `early_stopping`. To guarantee the full `max_iter` epochs execute, pass `early_stopping=False, tol=None`.",
      examTakeaway: "Two real stopping controls in `SGDRegressor`: `early_stopping=False` (validation split) and `tol=None` (training loss plateau)."
    }
  },
  {
    id: "s3-lin-p1-q178",
    source: "P1 Q178",
    marks: 1,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "In SGDClassifier, loss='log' makes it equivalent to:",
    options: [
      { key: "A", text: "LogisticRegression(solver='sgd')" },
      { key: "B", text: "Perceptron()" },
      { key: "C", text: "LinearSVC()" },
      { key: "D", text: "RidgeClassifier()" },
      { key: "E", text: "None of these" }
    ],
    correctAnswers: ["E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Conceptually, `SGDClassifier(loss='log_loss')` (written `'log'` in older scikit-learn versions before deprecation) trains **Logistic Regression** using stochastic gradient descent. However, `sklearn.linear_model.LogisticRegression` has **no `solver='sgd'`** option (its valid solvers are `'lbfgs'`, `'liblinear'`, `'newton-cg'`, `'newton-cholesky'`, `'sag'`, `'saga'`). Therefore none of options (A)–(D) is an exact valid equivalent, making **(E) None of these** correct.",
      distractors: {
        "A": "Incorrect — Trap option! `LogisticRegression(solver='sgd')` raises `ValueError: LogisticRegression supports only solvers in [...]` because `'sgd'` does not exist as a solver name in `LogisticRegression`.",
        "B": "Incorrect — `Perceptron()` corresponds to `SGDClassifier(loss='perceptron', penalty=None, learning_rate='constant')`, not log loss.",
        "C": "Incorrect — `LinearSVC()` minimizes **hinge / squared-hinge** loss (`SGDClassifier(loss='hinge')` approximates linear SVM), not logistic log loss.",
        "D": "Incorrect — `RidgeClassifier()` converts binary targets to `{-1, +1}` and minimizes L2-regularized **squared error**, not log loss."
      },
      underlyingConcept: "`SGDClassifier` is a unified stochastic optimizer for linear classifiers where `loss` selects the model family:\n- `loss='hinge'` (default) → Linear SVM\n- `loss='log_loss'` (old: `'log'`) → Logistic Regression (enables `.predict_proba()`)\n- `loss='perceptron'` → Perceptron.",
      examTakeaway: "Watch out for fake API arguments! `LogisticRegression` has **no** `solver='sgd'`, and modern sklearn spells `'log'` as **`'log_loss'`**."
    }
  },
  {
    id: "s3-lin-p1-q183",
    source: "P1 Q183",
    marks: 2,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "class_weight='balanced'. Which statements are correct?",
    options: [
      { key: "A", text: "Weights inversely proportional to class frequencies" },
      { key: "B", text: "Penalizes minority-class errors more" },
      { key: "C", text: "Forces both classes to have equal number of samples" },
      { key: "D", text: "Can be applied to LogisticRegression, SGDClassifier, RidgeClassifier" }
    ],
    correctAnswers: ["A", "B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** Scikit-learn computes each class weight as $w_c = \\frac{n_{\\text{samples}}}{n_{\\text{classes}} \\cdot n_c}$, which is strictly inversely proportional to class count $n_c$.\n- **(B) Correct:** Because a rare (minority) class has small $n_c$, it receives a larger weight $w_c$, scaling up the loss penalty whenever a minority sample is misclassified.\n- **(D) Correct:** `LogisticRegression`, `SGDClassifier`, and `RidgeClassifier` all accept the `class_weight='balanced'` parameter.",
      distractors: {
        "C": "Incorrect — `class_weight='balanced'` **does not resample** (no oversampling, undersampling, or SMOTE). The dataset keeps the exact same sample counts per class; only the *loss terms* are reweighted."
      },
      underlyingConcept: "Cost-sensitive weighting adjusts the training objective directly: $\\mathcal{L} = \\sum_i w_{y_i} \\ell(y_i, \\hat{y}_i)$. For example, with 900 class-0 samples and 100 class-1 samples ($n=1000$, 2 classes): $w_0 = 1000/(2\\times 900) = 0.56$ and $w_1 = 1000/(2\\times 100) = 5.0$. Both classes contribute equally to total loss without fabricating synthetic rows or discarding majority rows.",
      examTakeaway: "`class_weight='balanced'` = **reweight the loss** ($n / (K \\cdot n_c)$), **NEVER** resample the data."
    }
  },
  {
    id: "s3-lin-p4-q11",
    source: "P4 Q11",
    marks: 3,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "Both models fit on same data with 10 features. Absolute difference in learnable parameters?",
    code: "model1: LinearRegression(fit_intercept=True, copy_X=True)\nmodel2: LinearRegression(fit_intercept=False, copy_X=False)",
    codeLang: "text",
    correctValue: 1,
    tolerance: 0.01,
    answerDisplay: "1",
    unitHint: "Enter the integer difference |params(model1) - params(model2)|.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Count the learnable parameters for each model on $p = 10$ features:\n- **`model1`** (`fit_intercept=True`): `10` feature weights (`coef_`) + `1` bias/intercept (`intercept_`) = **11** learnable parameters.\n- **`model2`** (`fit_intercept=False`): `10` feature weights (`coef_`) + `0` intercept (forced through the origin) = **10** learnable parameters.\n\nThe `copy_X` flag only controls whether `X` is copied in memory before solving (preventing in-place overwrite); it does **not** affect the number of model parameters.\n\nAbsolute difference = $|11 - 10| = \\mathbf{1}$.",
      commonTraps: [
        "Thinking `copy_X` doubles or changes the parameter count — it is purely a memory-safety option.",
        "Forgetting to include `intercept_` as a learnable parameter, mistakenly answering `0`."
      ],
      underlyingConcept: "An ordinary linear regression model predicts $\\hat{y} = w_1 x_1 + \\dots + w_p x_p + b$. Setting `fit_intercept=False` fixes $b = 0$, reducing learnable parameters from $p + 1$ to $p$ (appropriate only if data is already centered or domain physics requires the line to pass through the origin).",
      examTakeaway: "`LinearRegression` learnable params = $p + 1$ if `fit_intercept=True`, else $p$. `copy_X` never changes math or parameter count."
    }
  },
  {
    id: "s3-lin-p4-q20",
    source: "P4 Q20",
    marks: 3,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "linear-sgd-reg",
    prompt: "SGDRegressor(loss='squared_error', penalty='elasticnet', alpha=0.0001, l1_ratio=0.3). Which holds?",
    options: [
      { key: "A", text: "No regularization" },
      { key: "B", text: "Regularization, and it can also do some feature selection" },
      { key: "C", text: "Regularization that cannot do feature selection" },
      { key: "D", text: "Very likely to overfit" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`penalty='elasticnet'` with `alpha=0.0001 > 0` and `l1_ratio=0.3` applies a convex combination of **30% L1 (Lasso)** and **70% L2 (Ridge)** regularization:\n$$\\Omega(\\mathbf{w}) = \\alpha \\left(0.3 \\|\\mathbf{w}\\|_1 + 0.7 \\cdot \\frac{1}{2}\\|\\mathbf{w}\\|_2^2\\right)$$\nBecause the L1 component is non-zero (`l1_ratio > 0`), the penalty has corners at zero coordinates and can drive unimportant feature weights to **exactly `0`**, enabling feature selection.",
      distractors: {
        "A": "Incorrect — Regularization is active because `penalty='elasticnet'` and `alpha=0.0001 > 0` (to turn off regularization, you need `penalty=None` or `alpha=0`).",
        "C": "Incorrect — That describes pure **L2 (Ridge)** regularization (`penalty='l2'` or `l1_ratio=0`), which shrinks weights close to zero but never sets them identically to zero.",
        "D": "Incorrect — `alpha=0.0001` is actually scikit-learn's sensible default regularization strength; nothing here implies the model is \"very likely to overfit\"."
      },
      underlyingConcept: "Elastic Net combines the best of both worlds: L1 (`l1_ratio`) induces sparsity (automatic feature selection), while L2 (`1 - l1_ratio`) stabilizes correlated features by grouping them together instead of arbitrarily dropping all but one.",
      examTakeaway: "`elasticnet` with `0 < l1_ratio <= 1` and `alpha > 0` **regularizes AND performs feature selection** via its L1 term."
    }
  },

  /* =========================================================
     3.2 KNN, Naive Bayes and SVM (5 Q)
     ========================================================= */
  {
    id: "s3-knn-p2-q18",
    source: "P2 Q18",
    marks: 4,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "knn-nb-svm",
    prompt: "KNeighborsRegressor(n_neighbors=3, uniform, euclidean). y_pred for X_test=[[5]]?",
    code: "X_train=[[1],[3],[4],[6]] y_train=[10,30,40,60]",
    codeLang: "python",
    correctValue: 43.33,
    tolerance: 0.02,
    answerDisplay: "43.33",
    unitHint: "Enter the predicted value rounded to 2 decimal places.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute Euclidean distance $|x_i - 5|$ from the test point `x = 5` to every training point:\n- `x=1` (`y=10`): $|1-5| = 4$\n- `x=3` (`y=30`): $|3-5| = 2$\n- `x=4` (`y=40`): $|4-5| = 1$\n- `x=6` (`y=60`): $|6-5| = 1$\n\nThe `n_neighbors=3` nearest points are **`x=4` (`y=40`)**, **`x=6` (`y=60`)**, and **`x=3` (`y=30`)**. With `weights='uniform'`, prediction is their arithmetic mean:\n$$\\hat{y} = \\frac{40 + 60 + 30}{3} = \\frac{130}{3} \\approx \\mathbf{43.33}$$",
      commonTraps: [
        "Using `weights='distance'` ($1/d$): gives $\\frac{40(1) + 60(1) + 30(0.5)}{1 + 1 + 0.5} = \\frac{115}{2.5} = 46.0$, not `43.33`.",
        "Averaging all 4 training targets (`140/4 = 35`) instead of only the $k=3$ nearest neighbors.",
        "Using `k=2` (just the tied closest points `4` and `6`) and answering `50`."
      ],
      underlyingConcept: "For regression, `KNeighborsRegressor` outputs the (weighted) **average** of the target values of the $k$ nearest training instances — unlike `KNeighborsClassifier`, which outputs the majority **class label**. In 1-D, Euclidean distance simplifies to $|x_i - x_{\\text{test}}|$.",
      examTakeaway: "KNN regression = **mean** of $k$ nearest $y$ values (unless `weights='distance'`, in which case weight each by $1/d$)."
    }
  },
  {
    id: "s3-knn-p3-q9",
    source: "P3 Q9",
    marks: 2,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "knn-nb-svm",
    prompt: "KNN (k=3) prediction for test point (4,4)?",
    code: "X=[[1,1],[2,2],[3,3],[10,10],[11,11]], y=[0,0,0,1,1]",
    codeLang: "python",
    correctValue: 0,
    tolerance: 0.01,
    answerDisplay: "0",
    unitHint: "Enter the predicted integer class label (0 or 1).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Since all points lie on the diagonal line $x_1 = x_2$, Euclidean distance from `(4, 4)` to `(a, a)` is $|a - 4|\\sqrt{2}$:\n- `(3,3)` (`y=0`): $\\sqrt{2} \\approx 1.41$\n- `(2,2)` (`y=0`): $2\\sqrt{2} \\approx 2.83$\n- `(1,1)` (`y=0`): $3\\sqrt{2} \\approx 4.24$\n- `(10,10)` (`y=1`): $6\\sqrt{2} \\approx 8.49$\n- `(11,11)` (`y=1`): $7\\sqrt{2} \\approx 9.90$\n\nThe 3 nearest neighbors are `(3,3)`, `(2,2)`, and `(1,1)` — all three have label **`0`**. Unanimous majority vote predicts **`0`**.",
      commonTraps: [
        "Confusing `y=[0,0,0,1,1]` with continuous regression and checking whether `0` or `1` is the index instead of the class label.",
        "Computing distance to class centroids instead of individual points (though even centroids `(2,2)` vs `(10.5,10.5)` give class `0` here)."
      ],
      underlyingConcept: "`KNeighborsClassifier` is a non-parametric, lazy learner: it stores the training points directly and, at prediction time, finds the $k$ closest points and returns the most frequent class label.",
      examTakeaway: "For KNN classification, pick the $k$ smallest distances and take the **majority class vote**."
    }
  },
  {
    id: "s3-knn-p4-q12",
    source: "P4 Q12",
    marks: 3,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "knn-nb-svm",
    prompt: "RadiusNeighborsRegressor(radius=1.0). Output of predict([[1.5]]) (1 decimal)?",
    code: "X=[[0],[1],[2],[3]], y=[0,0,1,1]",
    codeLang: "python",
    correctValue: 0.5,
    tolerance: 0.01,
    answerDisplay: "0.5",
    unitHint: "Enter the predicted value (1 decimal place).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Select **all** training points within distance `radius = 1.0` (i.e. $1.5 - 1.0 \\le x \\le 1.5 + 1.0$, interval **`[0.5, 2.5]`**):\n- `x = 0`: $|0 - 1.5| = 1.5 > 1.0$ (outside)\n- `x = 1`: $|1 - 1.5| = 0.5 \\le 1.0$ (**inside**, `y = 0`)\n- `x = 2`: $|2 - 1.5| = 0.5 \\le 1.0$ (**inside**, `y = 1`)\n- `x = 3`: $|3 - 1.5| = 1.5 > 1.0$ (outside)\n\nTwo points lie inside the radius: `x = 1` (`y = 0`) and `x = 2` (`y = 1`). Prediction is their mean:\n$$\\hat{y} = \\frac{0 + 1}{2} = \\mathbf{0.5}$$",
      commonTraps: [
        "Confusing `radius=1.0` with **diameter** `1.0` (radius `0.5`): `x=1` and `x=2` sit exactly at distance `0.5`, which is still within `[1.0, 2.0]`!",
        "Thinking `RadiusNeighborsRegressor` uses a fixed `k=1` neighbor instead of *every* point inside `[q - r, q + r]`."
      ],
      underlyingConcept: "Unlike `KNeighborsRegressor` (fixed neighbor count $k$, variable neighborhood size), `RadiusNeighborsRegressor` fixes the distance radius $r$ and averages *all* training points satisfying $d(x_i, q) \\le r$. In sparse regions where zero training points fall inside the radius, it warns and returns `NaN`.",
      examTakeaway: "Draw the interval **`[query - radius, query + radius]`**, keep every training point inside it, and average their `y` values."
    }
  },
  {
    id: "s3-knn-p2-q11",
    source: "P2 Q11",
    marks: 5,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "knn-nb-svm",
    prompt: "GaussianNB on continuous features, some with very large variance, no preprocessing. Most accurate?",
    options: [
      { key: "A", text: "Fails because features must be standardized" },
      { key: "B", text: "Large-variance features dominate" },
      { key: "C", text: "Very small-variance features can dominate due to sharper likelihood peaks" },
      { key: "D", text: "Ignores variance" }
    ],
    correctAnswers: ["C"],
    needsVerification: true,
    verificationNote: "SUBTLE / DEBATABLE KEY: The official exam key marks (C) because the Gaussian PDF $\\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-(x-\\mu)^2/(2\\sigma^2)}$ has a very tall peak and sharp exponential penalty when $\\sigma^2$ is tiny. However, mathematically, *rescaling* a single feature by a constant cancels out in the log-likelihood ratio $\\log P(x_j|c_1) - \\log P(x_j|c_0)$ (aside from sklearn's tiny `var_smoothing` additive term, which is scaled to the max variance across all features!). Learn (C) for the exam key, and note the nuance.",
    explanation: {
      whyCorrect: "Option **(C)** is the keyed answer. Under `GaussianNB`, each feature $x_j$ inside class $c$ is modeled by an independent Gaussian likelihood:\n$$P(x_j \\mid c) = \\frac{1}{\\sqrt{2\\pi\\sigma_{c,j}^2}} \\exp\\left(-\\frac{(x_j - \\mu_{c,j})^2}{2\\sigma_{c,j}^2}\\right)$$\nWhen $\\sigma_{c,j}^2$ is very small, the term $\\frac{(x_j - \\mu_{c,j})^2}{2\\sigma_{c,j}^2}$ grows sharply for even tiny deviations from $\\mu_{c,j}$, creating a narrow, spiky density that produces huge swings in log-likelihood — and with sklearn's `var_smoothing` (default `1e-9 * max(var)`), tiny-variance features are also most sensitive to relative smoothing!",
      distractors: {
        "A": "Incorrect — `GaussianNB` does **not** fail or crash without standardization; it fits per-feature means and variances natively.",
        "B": "Incorrect — This confuses `GaussianNB` with **distance-based models** like KNN/SVM/PCA (where large-scale/large-variance features dominate Euclidean distance). In a Gaussian PDF, large variance *flattens* the density curve, producing gentler log-likelihood changes.",
        "D": "Incorrect — `GaussianNB` explicitly estimates and stores `var_` for every `(class, feature)` pair and divides squared deviations by it."
      },
      underlyingConcept: "In `GaussianNB`, scaling invariance holds approximately because multiplying feature $j$ by $s$ multiplies both $(x_j-\\mu_{c,j})^2$ and $\\sigma_{c,j}^2$ by $s^2$, canceling in the exponent. However, if a feature has *near-zero intrinsic variance* in one class compared to another (e.g., tightly clustered points), deviations penalize that class disproportionately.",
      examTakeaway: "Don't confuse Naive Bayes with KNN/SVM: large variance **flattens** a Gaussian bell curve; tiny variance makes it **tall and sharp** (C)."
    }
  },
  {
    id: "s3-knn-p4-q27",
    source: "P4 Q27",
    marks: 4,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "knn-nb-svm",
    prompt: "SVC(rbf, C=0.1) = model1; SVC(rbf, C=100) = model2. Which are correct?",
    options: [
      { key: "A", text: "model2 likely has lower bias and higher variance" },
      { key: "B", text: "Larger C penalizes misclassification more strongly" },
      { key: "C", text: "model1 must always do better on test because lower training accuracy" },
      { key: "D", text: "gamma has no effect since kernel is rbf" }
    ],
    correctAnswers: ["A", "B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** `C=100` makes `model2` strongly prioritize fitting every training point (harder, narrower, wigglier boundary) → **lower bias, higher variance** (greater risk of overfitting).\n- **(B) Correct:** In SVM's soft-margin objective $\\frac{1}{2}\\|\\mathbf{w}\\|^2 + C \\sum_i \\xi_i$, `C` directly multiplies the slack penalty $\\xi_i$ for margin violations and misclassifications.",
      distractors: {
        "C": "Incorrect — Lower training accuracy does **not** guarantee better test accuracy! `C=0.1` might simply be **underfitting** (high bias) if the true decision boundary is complex.",
        "D": "Incorrect — Completely backwards! `gamma` directly controls the width/reach of the RBF kernel $K(x, x') = \\exp(-\\gamma \\|x - x'\\|^2)$. (It is ignored only when `kernel='linear'`.)"
      },
      underlyingConcept: "`C` is the **inverse** regularization strength in SVMs:\n- **Small `C`** → strong regularization → wide soft margin, more support vectors, higher bias, lower variance.\n- **Large `C`** → weak regularization → narrow hard margin, fewer support vectors, lower bias, higher variance.",
      examTakeaway: "SVM `C` = penalty on errors: large `C` → hard margin (low bias, high variance). `gamma` IS the RBF kernel parameter."
    }
  },

  /* =========================================================
     3.3 Bias-variance and ensembles (6 Q)
     ========================================================= */
  {
    id: "s3-ens-p2-q14",
    source: "P2 Q14",
    marks: 3,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "Bias-variance statements: (1) more data reduces variance not bias; (2) low train error and high test error means high bias; (3) regularization reduces variance, adds bias; (4) ensembles of high-bias models always give low bias.",
    options: [
      { key: "A", text: "1 and 3" },
      { key: "B", text: "1,2,3" },
      { key: "C", text: "2 and 4" },
      { key: "D", text: "2 and 3" },
      { key: "E", text: "1 only" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(1) True:** Gathering more training data stabilizes parameter estimates (lowers **variance**), but cannot fix a model class that is fundamentally too simple to represent the true pattern (**bias** remains).\n- **(3) True:** Regularization (Ridge/Lasso/depth limits) constrains model flexibility, reducing **variance** at the cost of introducing a modest amount of **bias**.\n- **(2) False:** Low train error + high test error is the textbook signature of **high variance (overfitting)**, NOT high bias.\n- **(4) False:** Bagging/averaging high-bias models (like depth-1 stumps) leaves bias unchanged (still high!). Boosting can reduce bias, but not **'always'**.",
      distractors: {
        "B": "Incorrect — Includes statement (2), which reverses the definition of high bias vs high variance.",
        "C": "Incorrect — Both statements (2) and (4) are false.",
        "D": "Incorrect — Includes false statement (2) and omits true statement (1).",
        "E": "Incorrect — Omits statement (3), which accurately describes the bias-variance effect of regularization."
      },
      underlyingConcept: "Expected test error decomposes as $\\text{Bias}^2 + \\text{Variance} + \\text{Irreducible Noise}$:\n- **High Bias (Underfitting):** High train error AND high test error. Fix with more complex models, better features, or boosting.\n- **High Variance (Overfitting):** Low train error AND high test error. Fix with more data, regularization, pruning, or bagging.",
      examTakeaway: "Low train + high test = **variance**. More data & regularization fight **variance**; boosting targets **bias** (not always guaranteed)."
    }
  },
  {
    id: "s3-ens-p2-q12",
    source: "P2 Q12",
    marks: 5,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "rf1: n_estimators=300, max_depth=None, max_features='sqrt'; rf2: max_depth=5, max_features=None. Most accurate?",
    options: [
      { key: "A", text: "rf1 always has lower training error" },
      { key: "B", text: "rf2 more likely to suffer higher tree correlation" },
      { key: "C", text: "rf1 reduces bias mainly by restricting depth" },
      { key: "D", text: "rf2 generalizes better due to deeper trees" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "In `rf2`, `max_features=None` (consider **all** features at every node split) means every tree can pick the same dominant predictor at the top splits. Consequently, the trees look very similar — suffering **higher inter-tree correlation** $\\rho$, which weakens Random Forest's variance reduction.",
      distractors: {
        "A": "Incorrect — **'always'** is too strong (though unpruned `rf1` *usually* has lower training error, `max_features='sqrt'` vs `None` and random sampling mean no absolute guarantee holds on every dataset).",
        "C": "Incorrect — `rf1` has `max_depth=None` (unrestricted full depth!), so it does **not** restrict depth — and restricting depth increases bias rather than reducing it.",
        "D": "Incorrect — `rf2` has **shallower** trees (`max_depth=5`), not deeper trees than `rf1` (`max_depth=None`)."
      },
      underlyingConcept: "The variance of an average of $B$ identically distributed trees with individual variance $\\sigma^2$ and pairwise correlation $\\rho$ is:\n$$\\mathrm{Var}(\\bar{T}) = \\rho\\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2$$\nAdding more trees $B$ shrinks only the second term. Setting `max_features='sqrt'` (the signature trick of Random Forest over plain Bagging) directly reduces **$\\rho$** by decorrelating trees.",
      examTakeaway: "`max_features=None` degenerates Random Forest into plain Bagged Trees → strong features dominate every tree → **higher tree correlation**."
    }
  },
  {
    id: "s3-ens-p3-q14",
    source: "P3 Q14",
    marks: 2,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "RandomForestRegressor(n_estimators=200, max_features=5, bootstrap=True), 20 features. True statement?",
    options: [
      { key: "A", text: "Each tree sees the entire dataset, shuffled" },
      { key: "B", text: "Uses all 20 features per split, only 5 trees bootstrapped" },
      { key: "C", text: "Only 5 trees use feature subsets" },
      { key: "D", text: "Each tree considers only 5 randomly chosen features at every split" }
    ],
    correctAnswers: ["D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`max_features=5` tells **every single tree** in the forest to draw a fresh random subset of `5` features (out of `20`) when searching for the best split at **each internal node**.",
      distractors: {
        "A": "Incorrect — `bootstrap=True` means each tree trains on a **bootstrap sample** (sampled *with replacement*, same size $n$, containing ~63.2% unique rows on average) — NOT the entire unresampled dataset shuffled.",
        "B": "Incorrect — Misreads `max_features=5` as the number of bootstrapped trees. All 200 trees are bootstrapped (`bootstrap=True`), and each split considers only 5 features, not 20.",
        "C": "Incorrect — Feature subsampling applies to **all 200 trees** at every split, not just 5 trees."
      },
      underlyingConcept: "Random Forest injects two layers of randomness:\n1. **Row bagging (`bootstrap=True`):** each tree sees a bootstrap sample of rows.\n2. **Feature subsampling (`max_features`):** each *split* inside each tree only examines a random subset of candidate features.\nTogether these decorrelate trees and cut ensemble variance.",
      examTakeaway: "`max_features=k` is applied **per node split** across **every tree** — not once per tree and never to limit `n_estimators`."
    }
  },
  {
    id: "s3-ens-p3-q28",
    source: "P3 Q28",
    marks: 2,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "BaggingClassifier(KNN(n_neighbors=3, weights='distance'), n_estimators=30, max_samples=100, bootstrap=False). Which is correct?",
    options: [
      { key: "A", text: "Uses bootstrapping" },
      { key: "B", text: "Model tested on OOB samples" },
      { key: "C", text: "weights='distance' treats all neighbours equally" },
      { key: "D", text: "Ensemble has 3 KNN classifiers" },
      { key: "E", text: "None of these" }
    ],
    correctAnswers: ["E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Every single statement (A)–(D) is false, so **(E) None of these** is correct:\n- `bootstrap=False` disables bootstrapping (performs **pasting**: sampling without replacement).\n- Without bootstrapping, scikit-learn forbids `oob_score=True` (and `oob_score` defaults to `False` anyway).\n- `weights='distance'` weights neighbors inversely by distance ($1/d$), not equally.\n- `n_estimators=30` creates **30** KNN classifiers, not 3 (`3` is `n_neighbors`).",
      distractors: {
        "A": "Incorrect — Explicitly sets `bootstrap=False`, which samples *without* replacement (called **pasting**, not bootstrapping).",
        "B": "Incorrect — Out-of-bag (`oob_score`) evaluation requires `bootstrap=True` (and explicitly setting `oob_score=True`).",
        "C": "Incorrect — `weights='uniform'` treats all neighbors equally; `weights='distance'` weights closer neighbors more strongly ($1/d$).",
        "D": "Incorrect — Confuses `n_neighbors=3` (neighbors per KNN) with `n_estimators=30` (number of base KNN models in the ensemble)."
      },
      underlyingConcept: "In `BaggingClassifier`:\n- `bootstrap=True` → **Bagging** (with replacement; leaves ~37% OOB samples).\n- `bootstrap=False` → **Pasting** (without replacement; no OOB samples allowed).\n- `n_estimators` = count of base learners.",
      examTakeaway: "Carefully separate ensemble parameters (`n_estimators`, `bootstrap`, `max_samples`) from base-estimator parameters (`n_neighbors`, `weights`)."
    }
  },
  {
    id: "s3-ens-p4-q19",
    source: "P4 Q19",
    marks: 3,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "RandomForestRegressor vs GradientBoostingRegressor (100 trees each). Correct statement?",
    options: [
      { key: "A", text: "RF weighted sum with later trees heavier; GB simple mean" },
      { key: "B", text: "RF averages independent trees (more trees won't overfit)" },
      { key: "C", text: "GB reduces bias sequentially so 500 trees carry no overfit risk" },
      { key: "D", text: "Both use majority vote of leaves" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`RandomForestRegressor` is a **bagging** ensemble that builds trees independently in parallel and outputs their **simple average**. Increasing `n_estimators` lowers variance toward a finite floor without increasing model complexity or causing overfitting.",
      distractors: {
        "A": "Incorrect — Exactly backwards! **GB** builds trees sequentially as a weighted additive sum (scaled by `learning_rate`), while **RF** takes an unweighted simple mean of independent trees.",
        "C": "Incorrect — Because **GB** fits residual errors sequentially, pushing `n_estimators` too high (e.g. `500` with high learning rate) can fit noise and **overfit** badly.",
        "D": "Incorrect — Both are **regressors** predicting continuous values (mean of leaf values, then average/sum across trees), NOT classifiers using majority vote."
      },
      underlyingConcept: "Bagging (RF) vs Boosting (GB):\n- **RF:** Parallel independent deep trees → simple average → reduces **variance** → safe to increase `n_estimators`.\n- **GB:** Sequential shallow trees fitting negative gradients → additive sum → reduces **bias** → too many trees can **overfit**.",
      examTakeaway: "RF = parallel average (**variance** reduction, more trees don't overfit). GB = sequential sum (**bias** reduction, more trees *can* overfit)."
    }
  },
  {
    id: "s3-ens-p4-q21",
    source: "P4 Q21",
    marks: 3,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "bias-variance-ensembles",
    prompt: "A: Increasing AdaBoost estimators can sometimes reduce test accuracy while training error falls. R: After each iteration, weights of correctly classified samples are increased.",
    options: [
      { key: "A", text: "Both true, R explains A" },
      { key: "B", text: "Both true, R doesn't explain A" },
      { key: "C", text: "A true, R false" },
      { key: "D", text: "A false, R true" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **Assertion (A) is TRUE:** On noisy datasets, adding too many AdaBoost weak learners can cause the ensemble to obsess over mislabeled/noisy outliers, driving training error down while overfitting and hurting test accuracy.\n- **Reason (R) is FALSE:** AdaBoost increases the weights of **misclassified** samples (and decreases weights of correctly classified samples) so the next weak learner focuses on the hardest examples.",
      distractors: {
        "A": "Incorrect — R is false (it flips *misclassified* to *correctly classified*).",
        "B": "Incorrect — R is false, not true.",
        "D": "Incorrect — Both parts are flipped: A is true and R is false."
      },
      underlyingConcept: "In AdaBoost, each sample's weight updates as $w_i \\leftarrow w_i \\exp(\\alpha_t \\cdot \\mathbb{I}[y_i \\ne h_t(x_i)])$ (normalized to sum to 1). Because $\\alpha_t > 0$, errors get amplified exponentially — which makes AdaBoost powerful on clean data, but sensitive to label noise and outliers.",
      examTakeaway: "Always check Assertion and Reason **independently** first. AdaBoost up-weights **misclassified** samples, NEVER correctly classified ones."
    }
  },

  /* =========================================================
     3.4 Multi-layer perceptron (2 Q)
     ========================================================= */
  {
    id: "s3-mlp-p2-q21",
    source: "P2 Q21",
    marks: 5,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "mlp",
    prompt: "MLPRegressor(hidden_layer_sizes=(3,2)). 4 input features, 1 output. Number of weights (ignore bias)?",
    correctValue: 20,
    tolerance: 0.01,
    answerDisplay: "20",
    unitHint: "Enter the integer count of weight parameters (excluding biases).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Write out the layer sizes in order: **`4 → 3 → 2 → 1`**.\n\nIn a fully connected (dense) network, every neuron in one layer connects to every neuron in the next layer:\n- Input → Hidden 1: $4 \\times 3 = 12$ weights\n- Hidden 1 → Hidden 2: $3 \\times 2 = 6$ weights\n- Hidden 2 → Output: $2 \\times 1 = 2$ weights\n\nTotal weights (ignoring bias) = $12 + 6 + 2 = \\mathbf{20}$.",
      commonTraps: [
        "Adding biases when the question explicitly says `(ignore bias)` — biases would be $3 + 2 + 1 = 6$, giving `26` total parameters.",
        "Forgetting the output layer connection (`2 × 1 = 2`) and answering `18`.",
        "Multiplying all layer sizes together (`4 × 3 × 2 × 1 = 24`) instead of summing consecutive products."
      ],
      underlyingConcept: "For an MLP with layer widths $(n_0, n_1, \\dots, n_L)$:\n- Weight matrices stored in sklearn's `model.coefs_` have shapes $(n_{l-1}, n_l)$, totaling $\\sum_{l=1}^{L} n_{l-1} n_l$ weights.\n- Bias vectors stored in `model.intercepts_` have shapes $(n_l,)$, totaling $\\sum_{l=1}^{L} n_l$ biases.",
      examTakeaway: "Write the chain `in → h1 → h2 → out`, multiply each adjacent pair, and add them. Include biases **only** if asked."
    }
  },
  {
    id: "s3-mlp-p4-q10",
    source: "P4 Q10",
    marks: 3,
    type: "NAT",
    topicId: "model-building",
    subtopicId: "mlp",
    prompt: "MLPClassifier(hidden_layer_sizes=(100,50)) on 3-class data, 10 features. model.n_layers_?",
    correctValue: 4,
    tolerance: 0.01,
    answerDisplay: "4",
    unitHint: "Enter the integer value of model.n_layers_.",
    needsVerification: false,
    explanation: {
      whyCorrect: "In scikit-learn's `MLPClassifier`, `model.n_layers_` counts **all** layers: input + hidden layers + output:\n- Input layer (`10` neurons): **1**\n- Hidden layers (`100` neurons, `50` neurons): **2**\n- Output layer (`3` neurons for 3 classes): **1**\n\nTotal: `n_layers_` $= 1 + 2 + 1 = \\mathbf{4}$.",
      commonTraps: [
        "Answering `2` (counting only the hidden layers).",
        "Answering `3` (forgetting the input layer — note `len(model.coefs_) == 3`, NOT `n_layers_`!).",
        "Confusing layer count (`4`) with number of features (`10`) or classes (`3`)."
      ],
      underlyingConcept: "Useful scikit-learn MLP attributes after `.fit()`:\n- `model.n_layers_` = `len(hidden_layer_sizes) + 2` (counts nodes layers: input, hidden, output).\n- `len(model.coefs_)` = `n_layers_ - 1` (number of weight matrices between layers).\n- `model.n_outputs_` = `3` (for 3+ classes; `1` for binary classification).",
      examTakeaway: "`n_layers_ = len(hidden_layer_sizes) + 2` (always includes input AND output layer)."
    }
  },

  /* =========================================================
     3.5 Clustering (5 Q)
     ========================================================= */
  {
    id: "s3-clus-p2-q26",
    source: "P2 Q26",
    marks: 4,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "clustering",
    prompt: "Hierarchical agglomerative clustering. True statements?",
    options: [
      { key: "A", text: "Bottom-up merge based on linkage criteria" },
      { key: "B", text: "'complete' linkage uses the average distance" },
      { key: "C", text: "Metrics like manhattan, cosine, euclidean can be used" },
      { key: "D", text: "A valid metric is non-negative, symmetric and satisfies triangle inequality" }
    ],
    correctAnswers: ["A", "C", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** Agglomerative clustering starts with every data point in its own singleton cluster and merges pairs **bottom-up** according to the chosen linkage criterion.\n- **(C) Correct:** `AgglomerativeClustering` supports multiple distance metrics including `'euclidean'`, `'manhattan'`, and `'cosine'` (note: Ward linkage specifically requires Euclidean distance).\n- **(D) Correct:** Those are the standard mathematical metric axioms (non-negativity + identity of indiscernibles, symmetry $d(x,y)=d(y,x)$, and triangle inequality $d(x,z) \\le d(x,y)+d(y,z)$).",
      distractors: {
        "B": "Incorrect — **`'complete'` linkage** uses the **maximum** pairwise distance between two clusters. It is **`'average'` linkage** that uses the mean pairwise distance (and `'single'` uses the minimum)."
      },
      underlyingConcept: "Standard linkage definitions between clusters $A$ and $B$:\n- `single`: $\\min_{a\\in A, b\\in B} d(a,b)$ (prone to chaining)\n- `complete`: $\\max_{a\\in A, b\\in B} d(a,b)$ (compact, equal-diameter clusters)\n- `average`: $\\frac{1}{|A||B|}\\sum_{a\\in A, b\\in B} d(a,b)$\n- `ward`: minimizes increase in within-cluster variance (Euclidean only).",
      examTakeaway: "`single` = min, `complete` = **max**, `average` = mean. Remember the 4 metric axioms (note: technically cosine distance breaks the triangle inequality in strict math, though the exam key treats (C) and (D) as separate true statements)."
    }
  },
  {
    id: "s3-clus-p4-q5",
    source: "P4 Q5",
    marks: 4,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "clustering",
    prompt: "Single linkage, Euclidean. Which clusters merge first?",
    code: "A=(1,1), B=(2,2), C=(8,8), D=(10,10)",
    codeLang: "text",
    options: [
      { key: "A", text: "A and B" },
      { key: "B", text: "C and D" },
      { key: "C", text: "A and D" },
      { key: "D", text: "B and C" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "At step 1, each point is its own cluster. Single linkage merges the pair with the **smallest Euclidean distance**:\n- $d(A, B) = \\sqrt{(2-1)^2 + (2-1)^2} = \\sqrt{2} \\approx \\mathbf{1.41}$ ← **smallest!**\n- $d(C, D) = \\sqrt{(10-8)^2 + (10-8)^2} = \\sqrt{8} \\approx 2.83$\n- $d(B, C) = \\sqrt{(8-2)^2 + (8-2)^2} = \\sqrt{72} \\approx 8.49$\n- $d(A, D) = \\sqrt{(10-1)^2 + (10-1)^2} = \\sqrt{162} \\approx 12.73$\n\nSo **A and B** merge first.",
      distractors: {
        "B": "Incorrect — $d(C, D) = 2.83$, which is twice as large as $d(A, B) = 1.41$ (`C and D` merge *second*!).",
        "C": "Incorrect — `A` and `D` are the *farthest* apart pair ($12.73$).",
        "D": "Incorrect — $d(B, C) = 8.49$, which is far larger than both $AB$ and $CD$."
      },
      underlyingConcept: "Agglomerative clustering greedily merges the two closest clusters at each iteration. On step 1 (when all clusters have size 1), `single`, `complete`, and `average` linkage all produce the exact same first merge: the globally closest pair of points.",
      examTakeaway: "On step 1, just find the pair of points with the smallest Euclidean distance."
    }
  },
  {
    id: "s3-clus-p1-q184",
    source: "P1 Q184",
    marks: 2,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "clustering",
    prompt: "Elbow Method in KMeans: correct statements?",
    options: [
      { key: "A", text: "Plots number of clusters vs inertia to pick k" },
      { key: "B", text: "Elbow is where more clusters give a significantly larger inertia drop" },
      { key: "C", text: "Elbow is where adding clusters has diminishing returns" },
      { key: "D", text: "Always gives a clear unambiguous elbow" },
      { key: "E", text: "Can be visualized with distortion score vs k" }
    ],
    correctAnswers: ["A", "C", "E"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** The Elbow Method plots `k` (x-axis) against **inertia** / WCSS (y-axis) to guide cluster count selection.\n- **(C) Correct:** The \"elbow\" is the bend where adding more clusters stops giving sharp drops in inertia and yields **diminishing returns**.\n- **(E) Correct:** Distortion score (mean squared distance to nearest centroid, i.e. inertia divided by $n$) produces the exact same elbow shape when plotted vs `k`.",
      distractors: {
        "B": "Incorrect — Describes the *opposite* of an elbow! Before the elbow, adding clusters gives large drops; *at/after* the elbow, drops become **much smaller** (flattening out).",
        "D": "Incorrect — Real-world datasets often have smooth curves with no sharp, unambiguous elbow (which is why Silhouette Score and domain knowledge are also used)."
      },
      underlyingConcept: "Inertia (within-cluster sum of squared errors) **monotonically decreases** as $k$ increases, reaching `0` when $k = n$ (every point is its own cluster). Therefore you cannot simply minimize inertia — you look for the inflection point balancing compactness against parsimony.",
      examTakeaway: "Elbow = bend of **diminishing returns** on inertia or distortion vs $k$. It is heuristic and **not always** clear."
    }
  },
  {
    id: "s3-clus-p4-q24",
    source: "P4 Q24",
    marks: 3,
    type: "MCQ",
    topicId: "model-building",
    subtopicId: "clustering",
    prompt: "Which KMeans model likely converges slowest (same data)?",
    code: "model1: init='k-means++'\nmodel2: init='random'\nmodel3: default (k-means++), all n_init=10, random_state=0",
    codeLang: "text",
    options: [
      { key: "A", text: "model1" },
      { key: "B", text: "model2" },
      { key: "C", text: "model3" },
      { key: "D", text: "model3 snippet incorrect" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`model2` uses `init='random'`, which picks initial centroids uniformly at random. Poor starting placements (e.g., two centroids clumped inside the same cluster) force Lloyd's algorithm to take **more iterations** to shift centroids to convergence. Both `model1` and `model3` use `init='k-means++'` (the default), which deliberately spreads out initial centroids and typically converges faster.",
      distractors: {
        "A": "Incorrect — `init='k-means++'` places initial centroids far apart probabilistically, generally converging in fewer iterations than random initialization.",
        "C": "Incorrect — `KMeans`'s default initialization is already `'k-means++'`, making `model3` identical to `model1`.",
        "D": "Incorrect — Omitting `init` is completely valid Python/sklearn because `init='k-means++'` is the built-in default."
      },
      underlyingConcept: "The **k-means++** algorithm picks the first centroid randomly, then chooses each subsequent centroid with probability proportional to $D(x)^2$ (squared distance to the nearest already-chosen centroid). This dramatically reduces both iteration count and the risk of terrible local optima.",
      examTakeaway: "`KMeans` defaults to `init='k-means++'` (faster, better spread). `init='random'` is slower and more prone to poor local minima."
    }
  },
  {
    id: "s3-clus-p4-q28",
    source: "P4 Q28",
    marks: 4,
    type: "MSQ",
    topicId: "model-building",
    subtopicId: "clustering",
    prompt: "K-Means with 4 groups: runs give different groups; one cluster has far-from-centroid points. Likely explanations?",
    options: [
      { key: "A", text: "Different initial centroids can give different solutions" },
      { key: "B", text: "K may not match the natural grouping" },
      { key: "C", text: "K-Means guarantees the global optimum" },
      { key: "D", text: "K-Means maximizes within-cluster distance" }
    ],
    correctAnswers: ["A", "B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** K-Means optimizes a non-convex objective using alternating updates (Lloyd's algorithm), so different random initializations can converge to **different local optima** and different cluster assignments.\n- **(B) Correct:** If `K=4` does not match the true number/shape of natural clusters (or if outliers / elongated shapes exist), K-Means forces dissimilar, far-apart points together into the same cluster.",
      distractors: {
        "C": "Incorrect — K-Means only guarantees convergence to a **local optimum** (inertia decreases monotonically each step until stopping), NOT the global optimum. That is why `n_init` runs multiple restarts.",
        "D": "Incorrect — Exactly backwards! K-Means **minimizes** within-cluster sum of squared distances (inertia), never maximizes it."
      },
      underlyingConcept: "Because K-Means uses Euclidean distance to spherical centroids, it struggles when: (1) `K` is misspecified, (2) clusters have different densities/sizes or non-convex shapes (moons/rings), or (3) outliers pull centroids away from dense cores.",
      examTakeaway: "K-Means: **minimizes** inertia, guarantees only a **local** optimum, sensitive to initialization and wrong choice of `K`."
    }
  }
]);
