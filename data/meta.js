window.END_TERM_SECTIONS = [
  {
    id: "preprocessing-pandas",
    number: 1,
    title: "Preprocessing and Pandas",
    description: "Pandas chaining, copy vs view semantics, groupby filtering, missing value handling, KNNImputer, and impute-then-scale pipelines.",
    subtopics: [
      {
        id: "pandas-selection",
        title: "Pandas selection, copies and groupby",
        theory: [
          { label: "Chaining", text: "`head(n)` keeps the first `n` rows of the current result; `tail(n)` keeps the last `n`. Both default to `5`. Track the surviving row range after every single call." },
          { label: "Selecting", text: "Use `df[mask][['a', 'b']]` or `df.loc[mask, ['a', 'b']]`. Passing multiple column names always requires a **list** (double brackets)." },
          { label: "Copies", text: "A boolean filter returns a copy (not a live view), so mutating it leaves the original `df` unchanged. Use `df.loc[mask, col] = value` to modify in place. Under Copy-on-Write (pandas 3+), `SettingWithCopyWarning` is no longer emitted." },
          { label: "groupby", text: "`filter()` keeps or drops **whole groups** based on a group-level boolean. `transform()` returns one value per original row (ideal for boolean masks). `apply()` is general-purpose." },
          { label: "Watch", text: "Pay close attention to strict (`>`) vs inclusive (`>=`) inequalities in exam statements." }
        ]
      },
      {
        id: "missing-imputation",
        title: "Missing values and imputation",
        theory: [
          { label: "dropna", text: "`subset=[cols]` restricts the `NaN` check to only those columns. `how='any'` checks all columns (default). `axis=1` drops **columns** instead of rows." },
          { label: "NaN arithmetic", text: "`a + b` yields `NaN` if either operand is `NaN`. `a.add(b, fill_value=0)` treats a single missing side as `0` (both missing stays `NaN`). `sum(axis=1)` skips `NaN` by default." },
          { label: "Group-wise fill", text: "`df.groupby('Dept')['Age'].transform(lambda s: s.fillna(s.mean()))`. If an entire group has zero observed values, it stays `NaN`." },
          { label: "SimpleImputer", text: "Learns a single statistic per column (`mean`, `median`, `most_frequent`, or `constant`)." },
          { label: "KNNImputer", text: "Finds the `n_neighbors` closest rows using only coordinates present in both rows (`nan_euclidean_distances`, rescaled for missing coordinates), then averages their values for the missing feature." }
        ]
      },
      {
        id: "impute-then-scale",
        title: "Impute then scale",
        theory: [
          { label: "Order", text: "Always **impute first, then scale**, so the scaler computes its mean/std on complete data without missing values." },
          { label: "StandardScaler", text: "$$z = \\frac{x - \\mu}{\\sigma}$$ using **population variance** (dividing by $n$, `ddof=0`). Mean and standard deviation are computed *after* imputation." },
          { label: "Mean imputation", text: "Preserves the column mean unchanged, while reducing the column's variance because imputed points sit at distance $0$ from the mean." },
          { label: "Syntax", text: "`SimpleImputer` arguments are **keyword-only** in scikit-learn: `SimpleImputer(strategy='mean')`. `make_pipeline(...)` auto-generates lowercase step names." }
        ]
      }
    ]
  },
  {
    id: "feature-engineering",
    number: 2,
    title: "Feature Engineering",
    description: "MinMax and Standard scaling, VarianceThreshold, OneHotEncoder, MultiLabelBinarizer, ColumnTransformer, text vectorizers, image preprocessing, PCA, and PolynomialFeatures.",
    subtopics: [
      {
        id: "scaling-variance",
        title: "Scaling and variance threshold",
        theory: [
          { label: "MinMaxScaler", text: "$$x' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}$$ then stretched to `feature_range`. Both `min` and `max` come strictly from the data passed to `fit()`." },
          { label: "StandardScaler", text: "Centers each column to mean $0$ and population std $1$. It does **not** bound values into a fixed range and does **not** make a skewed distribution normal." },
          { label: "VarianceThreshold", text: "Keeps features whose **population variance** is strictly greater than `threshold`. A constant column has variance $0$." },
          { label: "Method", text: "$$\\mathrm{Var}(X) = \\frac{1}{n}\\sum_{i=1}^{n}(x_i - \\mu)^2$$ Always compute column by column." }
        ]
      },
      {
        id: "encoding-columntransformer",
        title: "Encoding and ColumnTransformer",
        theory: [
          { label: "OneHotEncoder", text: "Creates one binary column per category. Setting `drop='first'` gives $k - 1$ columns for $k$ categories." },
          { label: "Sparsity", text: "With one categorical feature of $k$ distinct categories, each row has exactly one `1`, so the fraction of zeros is $$\\frac{k - 1}{k}$$." },
          { label: "MultiLabelBinarizer", text: "For rows carrying multiple labels simultaneously. Produces one binary column per class in `classes_` order (sorted alphabetically unless `classes=` is passed explicitly)." },
          { label: "ColumnTransformer", text: "Output columns follow the order of the transformers list. Unlisted columns are dropped by default unless `remainder='passthrough'`. Row count never changes." }
        ]
      },
      {
        id: "text-vectorizers",
        title: "Text vectorizers",
        theory: [
          { label: "Defaults", text: "`lowercase=True`, token pattern matches 2+ word characters (`(?u)\\b\\w\\w+\\b`), and no stop-word removal by default." },
          { label: "CountVectorizer", text: "Produces a document-term matrix of token counts. `binary=True` converts all non-zero counts into `1`." },
          { label: "vocabulary_", text: "A Python `dict` mapping `term -> column_index`. Column indices are assigned in alphabetical order of terms." },
          { label: "n-grams", text: "`ngram_range=(min_n, max_n)` is a **2-tuple**. Count each distinct n-gram once across the corpus when computing vocabulary size." },
          { label: "min_df / max_df", text: "Filter on document frequency: terms appearing in strictly fewer than `min_df` or strictly more than `max_df` documents are dropped. Integers mean document counts; floats mean proportions." },
          { label: "TF-IDF", text: "Weights term frequency down for common terms across documents. Shares the exact same vocabulary/tokenization rules as `CountVectorizer`." }
        ]
      },
      {
        id: "image-preprocessing",
        title: "Image preprocessing and augmentation",
        theory: [
          { label: "Arrays", text: "NumPy image shape is `(height, width, channels)`; `uint8` pixel intensities span `0` to `255`. Channel indices are 0-based." },
          { label: "PIL", text: "`Image.resize((width, height))` takes width **first**, height second. `convert('L')` converts to 1-channel grayscale. Flattened length = $\\text{width} \\times \\text{height} \\times \\text{channels}$." },
          { label: "Order", text: "The past paper keys **grayscale → resize → flatten → augment**. Note: in real CV workflows, spatial augmentations (rotate/crop/flip) are normally applied on the 2-D image *before* flattening." },
          { label: "Augmentation", text: "Array slicing `image[r1:r2, c1:c2]` performs **cropping**. Other augmentations include flipping, rotating, and zooming." }
        ]
      },
      {
        id: "pca-polynomial",
        title: "PCA and polynomial features",
        theory: [
          { label: "PCA", text: "Principal components are orthogonal **linear combinations** of all original features, ordered by decreasing explained variance — not a subset of original columns." },
          { label: "n_components", text: "An integer fixes the exact count. A float (e.g. `0.95`) keeps the fewest components whose cumulative `explained_variance_ratio_` reaches at least that value." },
          { label: "Polynomial count", text: "With $n$ features and degree $d$, `PolynomialFeatures` creates $$\\binom{n+d}{d}$$ terms including the bias term. Subtract $1$ when `include_bias=False`." },
          { label: "FeatureUnion", text: "Executes transformers in parallel on the same input and horizontally concatenates their outputs, summing their column counts." }
        ]
      }
    ]
  },
  {
    id: "model-building",
    number: 3,
    title: "Model Building",
    description: "Linear models, SGD, regularization, KNN, Naive Bayes, SVM, bias-variance, ensembles, MLPs, and clustering.",
    subtopics: [
      {
        id: "linear-sgd-reg",
        title: "Linear models, SGD and regularisation",
        theory: [
          { label: "Ridge auto solver", text: "Scikit-learn chooses `cholesky` for ordinary dense data and iterative solvers (`sparse_cg`) for sparse data. (Note one quiz key conflict flagged in Q P1 Q172.)" },
          { label: "SGD adaptive", text: "Keeps learning rate at `eta0` while training loss improves; after `n_iter_no_change` non-improving epochs, divides LR by `5`; stops when LR falls below `1e-6`." },
          { label: "Stopping", text: "`early_stopping=False` disables validation-split stopping. `tol=None` disables loss-improvement stopping." },
          { label: "Losses", text: "`SGDClassifier(loss='log_loss')` trains logistic regression via SGD (older code wrote `'log'`). Note: `LogisticRegression` has no `solver='sgd'`." },
          { label: "Penalties", text: "L2 shrinks weights smoothly; L1 drives some weights to exactly `0` (feature selection); Elastic Net blends both according to `l1_ratio`." },
          { label: "class_weight='balanced'", text: "Weight for class $c$ is $$w_c = \\frac{n_{\\text{samples}}}{n_{\\text{classes}} \\cdot n_c}$$. Reweights the loss; does **not** resample rows." },
          { label: "Parameters", text: "One coefficient per feature, plus `1` intercept if `fit_intercept=True`." }
        ]
      },
      {
        id: "knn-nb-svm",
        title: "KNN, Naive Bayes and SVM",
        theory: [
          { label: "KNN", text: "Predicts from the $k$ nearest points: majority vote for classification, arithmetic mean for regression. Feature scaling is critical." },
          { label: "Weights", text: "`uniform` weights all neighbors equally; `distance` weights each neighbor by $1/d$." },
          { label: "Radius neighbors", text: "Uses **all** training points within distance `radius` instead of a fixed $k$." },
          { label: "GaussianNB", text: "Fits a mean and variance per feature per class assuming conditional independence given the class." },
          { label: "SVM C", text: "Large `C` strongly penalizes margin violations → harder margin, lower bias, higher variance. Small `C` → softer, wider margin." },
          { label: "RBF gamma", text: "Controls how far a single training point's influence reaches ($K(x, x') = \\exp(-\\gamma \\|x-x'\\|^2)$). Definitely matters for `kernel='rbf'`." }
        ]
      },
      {
        id: "bias-variance-ensembles",
        title: "Bias-variance and ensembles",
        theory: [
          { label: "Diagnosis", text: "Low train error + high test error = **high variance (overfitting)**. Both train and test error high = **high bias (underfitting)**." },
          { label: "Bagging", text: "Trains independent models on resamples and averages them to lower variance. `bootstrap=False` samples without replacement, so there are no OOB samples." },
          { label: "Random Forest", text: "`max_features` limits candidate features at **every node split**, decorrelating trees. Increasing `n_estimators` alone does not cause overfitting." },
          { label: "Gradient Boosting", text: "Adds trees sequentially to fit residual errors, lowering bias — but too many trees can overfit." },
          { label: "AdaBoost", text: "Increases weights of **misclassified** samples after each round so subsequent weak learners focus on hard examples." }
        ]
      },
      {
        id: "mlp",
        title: "Multi-layer perceptron",
        theory: [
          { label: "Weights", text: "Total weights (ignoring bias) = sum of products of consecutive layer sizes: input × h₁ + h₁ × h₂ + … + hₖ × output." },
          { label: "Biases", text: "One bias per non-input neuron (hidden + output). Add them only when the question asks for biases." },
          { label: "n_layers_", text: "Counts input + all hidden + output layers: `len(hidden_layer_sizes) + 2`." }
        ]
      },
      {
        id: "clustering",
        title: "Clustering",
        theory: [
          { label: "Agglomerative", text: "Bottom-up merging. Linkage rules: `single` = minimum pairwise distance, `complete` = maximum pairwise distance, `average` = mean pairwise distance." },
          { label: "Metric axioms", text: "A valid distance metric is non-negative, zero iff identical points, symmetric, and satisfies the triangle inequality." },
          { label: "KMeans", text: "Minimises within-cluster sum of squares (**inertia**). Reaches a **local optimum** dependent on initial centroids." },
          { label: "k-means++", text: "Spreads out initial centroids probabilistically, typically converging faster and better than `'random'`." },
          { label: "Elbow method", text: "Inertia always decreases as $k$ grows. Pick $k$ where the drop flattens (diminishing returns). The elbow is often ambiguous." }
        ]
      }
    ]
  },
  {
    id: "evaluation-metrics",
    number: 4,
    title: "Evaluation Metrics",
    description: "Confusion matrices, precision, recall, F1, classification_report, R², MAE, explained variance, clustering metrics, and target leakage.",
    subtopics: [
      {
        id: "classification-metrics",
        title: "Classification metrics",
        theory: [
          { label: "Formulas", text: "$$\\text{Precision} = \\frac{TP}{TP + FP},\\quad \\text{Recall} = \\frac{TP}{TP + FN},\\quad F_1 = \\frac{2PR}{P + R}$$" },
          { label: "Confusion matrix", text: "When **true labels are rows** and predicted labels are columns: Recall uses the **row sum**, Precision uses the **column sum**." },
          { label: "Choosing metrics", text: "Costly false negatives (fatal disease) → prioritize **Recall**. Costly false positives (good email marked spam) → prioritize **Precision**." },
          { label: "Trap", text: "High recall guarantees few false negatives — it says **nothing** about false positives." },
          { label: "classification_report", text: "Reports precision, recall, F1-score, support per class, overall accuracy, and macro/weighted averages." }
        ]
      },
      {
        id: "regression-clustering-leakage",
        title: "Regression, clustering metrics and leakage",
        theory: [
          { label: "R² score", text: "$$R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$$ Can be **negative** when a model performs worse than predicting the constant mean." },
          { label: "Explained variance", text: "$$\\text{EVS} = 1 - \\frac{\\mathrm{Var}(y - \\hat{y})}{\\mathrm{Var}(y)}$$ Unlike $R^2$, it ignores a constant additive bias in predictions." },
          { label: "MAE / MSE", text: "Mean absolute error and mean squared error are both non-negative (lower bound `0`)." },
          { label: "Clustering metrics", text: "Without ground-truth labels, use internal metrics like **Silhouette Score** ($[-1, 1]$, higher is better) or **Inertia** (lower is better)." },
          { label: "Leakage", text: "Any feature containing information unavailable at prediction time (e.g. next day's sales) leaks the target and invalidates evaluation." }
        ]
      }
    ]
  },
  {
    id: "tuning-cv-pipelines",
    number: 5,
    title: "Tuning, CV and Pipelines",
    description: "K-Fold, LOOCV, GridSearchCV fit counts, scoring strings, hyperparameters vs learned attributes, Pipelines, caching, and leakage prevention.",
    subtopics: [
      {
        id: "cv-gridsearch",
        title: "Cross-validation and grid search",
        theory: [
          { label: "K-fold & LOO", text: "Each fold acts as the test set once (~$n/k$ samples). Leave-One-Out CV trains $n$ models." },
          { label: "Fit count", text: "Total fits = (Cartesian product of parameter list lengths) × `cv`. Add `+1` only if final `refit=True` is explicitly counted." },
          { label: "best_score_", text: "The **mean** cross-validated score of the best parameter combination across folds (not max)." },
          { label: "Scorers", text: "Match task type: `r2` and `neg_*` error scorers for regression (negated so higher is always better in sklearn)." },
          { label: "Hyperparameters", text: "Set **before** fitting (e.g. `degree`, `min_samples_split`). Learned parameters end with a trailing underscore (`intercept_`, `coef_`)." }
        ]
      },
      {
        id: "pipelines-leakage",
        title: "Pipelines and leakage",
        theory: [
          { label: "Step contract", text: "Every intermediate step must implement `fit` and `transform`. The final step only needs `fit`. The `Pipeline` exposes the interface of its final step." },
          { label: "Parameter names", text: "Tune nested steps with `stepname__param` (**double underscore**). `make_pipeline` names steps using lowercased class names." },
          { label: "Leakage safety", text: "Putting scalers/imputers inside a `Pipeline` ensures they are refitted strictly on each CV training fold." },
          { label: "Caching", text: "`memory=` caches fitted intermediate transformers to disk to save time on repeated runs — it does **not** reduce memory or improve accuracy." },
          { label: "Common bugs", text: "Passing a class (`StandardScaler`) instead of an instance (`StandardScaler()`); calling `fit(X_train, X_test)`; calling `fit_transform()` when the last step is a regressor/classifier." }
        ]
      }
    ]
  },
  {
    id: "time-series",
    number: 6,
    title: "Time Series",
    description: "Resampling, variance stabilization, additive vs multiplicative decomposition, ADF & KPSS stationarity tests, and statsmodels ARIMA workflow.",
    subtopics: [
      {
        id: "trend-seasonality-resampling",
        title: "Trend, seasonality and resampling",
        theory: [
          { label: "resample()", text: "Changes the time-series frequency (e.g. daily → monthly) and requires an aggregation function like `.mean()` or `.sum()`." },
          { label: "Variance & trend", text: "A **log transform** stabilizes growing variance (requires positive values); **differencing** removes trend." },
          { label: "Decomposition", text: "Use `'additive'` when seasonal swings stay constant in magnitude; `'multiplicative'` when seasonal amplitude grows proportionally with the level." }
        ]
      },
      {
        id: "stationarity-arima",
        title: "Stationarity and ARIMA",
        theory: [
          { label: "Stationarity", text: "Mean, variance, and autocorrelation remain constant over time." },
          { label: "ADF test", text: "$H_0$: unit root (**non-stationary**). So $p < 0.05$ rejects $H_0$ → evidence of **stationarity**." },
          { label: "KPSS test", text: "$H_0$: **stationary**. So $p > 0.05$ fails to reject $H_0$ → no evidence against stationarity. Opposite null to ADF!" },
          { label: "Consistency", text: "Always run ADF and KPSS on the **same series**, and drop `NaN` values introduced by `.diff()` first." },
          { label: "ARIMA(p,d,q)", text: "AR order `p`, differencing `d`, MA order `q`. `model.fit()` returns a results object; call `.summary()` on the fitted results." }
        ]
      }
    ]
  },
  {
    id: "recommender-systems",
    number: 7,
    title: "Recommender Systems",
    description: "Cosine similarity vs distance, user-based collaborative filtering predictions, and content-based kNN recommenders.",
    subtopics: [
      {
        id: "similarity-recommenders",
        title: "Similarity and recommenders",
        theory: [
          { label: "Cosine similarity", text: "$$\\cos(\\mathbf{x}, \\mathbf{y}) = \\frac{\\mathbf{x} \\cdot \\mathbf{y}}{\\|\\mathbf{x}\\|\\,\\|\\mathbf{y}\\|},\\qquad d_{\\cos} = 1 - \\cos(\\mathbf{x}, \\mathbf{y})$$" },
          { label: "User-based CF", text: "Requires only the user-item interaction/ratings matrix. Prediction: $$\\hat{r}_{u,i} = \\frac{\\sum_{v} \\mathrm{sim}(u,v)\\, r_{v,i}}{\\sum_{v} |\\mathrm{sim}(u,v)|}$$ summed over users $v$ who rated item $i$." },
          { label: "Paper convention", text: "Ratings of `0` are treated as **not rated** for the target item, while cosine similarity is computed on the **full rating vectors**." },
          { label: "Content-based kNN", text: "Fits on item feature vectors. Since the query item is usually its own nearest neighbor (distance `0`), request `k + 1` neighbors and drop index `0`." }
        ]
      }
    ]
  }
];
