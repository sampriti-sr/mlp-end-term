window.END_TERM_QUESTIONS = (window.END_TERM_QUESTIONS || []).concat([
  /* =========================================================
     SECTION 1: PREPROCESSING AND PANDAS
     1.1 Pandas selection, copies and groupby (4 Q)
     ========================================================= */
  {
    id: "s1-pandas-p4-q8",
    source: "P4 Q8",
    marks: 3,
    type: "NAT",
    topicId: "preprocessing-pandas",
    subtopicId: "pandas-selection",
    prompt: "Dataset has 10 rows (1 to 10). Which row(s) are printed? (Enter sum of row numbers)",
    code: "print(df.head(6).tail(5).head(3).tail(2).head().tail())",
    codeLang: "python",
    correctValue: 7,
    tolerance: 0.01,
    answerDisplay: "7",
    unitHint: "Enter the integer sum of the surviving row numbers.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Trace the chained slicing step by step starting from rows `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`:\n1. `.head(6)` keeps the first 6 rows → `[1, 2, 3, 4, 5, 6]`\n2. `.tail(5)` keeps the last 5 rows of that result → `[2, 3, 4, 5, 6]`\n3. `.head(3)` keeps the first 3 rows → `[2, 3, 4]`\n4. `.tail(2)` keeps the last 2 rows → `[3, 4]`\n5. `.head()` defaults to `n=5`; since only 2 rows remain, it keeps both → `[3, 4]`\n6. `.tail()` also defaults to `n=5`; both rows still remain → `[3, 4]`.\n\nThe sum of the printed row numbers is $3 + 4 = 7$.",
      commonTraps: [
        "Forgetting the default argument: calling `.head()` or `.tail()` with no argument uses `n=5`, NOT `n=1`! Assuming `n=1` gives row `3` or `4` instead of `3 + 4 = 7`.",
        "Applying `.tail(5)` to the original 10-row DataFrame instead of the result of `.head(6)` — chaining always operates strictly on the previous step's output.",
        "Confusing 0-based indexing with 1-based row numbers: the prompt explicitly labels the rows `1 to 10`, so do not subtract 1 from each surviving row."
      ],
      underlyingConcept: "Method chaining in Pandas passes the returned DataFrame from each method directly into the next method from left to right. `DataFrame.head(n=5)` selects the first `min(n, len(df))` rows, and `DataFrame.tail(n=5)` selects the last `min(n, len(df))` rows. Neither throws an error when `n` exceeds the current number of rows — it simply returns all available rows.",
      examTakeaway: "Write the surviving interval `[start, end]` beneath each call from left to right, and remember `head()` and `tail()` default to `5` rows."
    }
  },
  {
    id: "s1-pandas-p2-q13",
    source: "P2 Q13",
    marks: 3,
    type: "MCQ",
    topicId: "preprocessing-pandas",
    subtopicId: "pandas-selection",
    prompt: "Select the correct observation.",
    code: "df = pd.DataFrame({'A':[10,20,30,40],'B':[1,2,3,4]})\nsubset = df[df['A'] > 20]\nsubset['B'] = subset['B'] * 2",
    codeLang: "python",
    options: [
      { key: "A", text: "Column B in df is updated" },
      { key: "B", text: "Column B in df remains unchanged" },
      { key: "C", text: "Pandas raises an error" },
      { key: "D", text: "None of these" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Boolean indexing (`df[df['A'] > 20]`) produces a separate filtered DataFrame (`subset`) rather than mutating `df`. When `subset['B'] = subset['B'] * 2` executes, only `subset`'s column `'B'` becomes `[6, 8]`, while the original `df['B']` stays `[1, 2, 3, 4]`. To update `df` directly, you must use label-based assignment: `df.loc[df['A'] > 20, 'B'] *= 2`.",
      distractors: {
        "A": "Incorrect — students often assume filtering creates a live reference back into `df`. In Pandas, boolean filtering returns an independent copy (and under Pandas 3 Copy-on-Write, any assignment on a derived DataFrame never propagates back to the parent).",
        "C": "Incorrect — Pandas does NOT raise a runtime exception here. Older Pandas (1.x/2.x without CoW) emitted a `SettingWithCopyWarning` (a warning, not an error), and Pandas 3.x with Copy-on-Write executes silently without even raising a warning.",
        "D": "Incorrect — option (B) accurately describes the resulting state of `df['B']` (`[1, 2, 3, 4]`)."
      },
      underlyingConcept: "In Pandas 1.x/2.x, chained assignments triggered `SettingWithCopyWarning` because Pandas could not always tell whether you wanted to modify `subset` or `df`. Starting with Pandas 3.0, **Copy-on-Write (CoW)** guarantees deterministic behavior: every indexing operation acts like a copy when mutated, so mutating `subset` *never* alters `df`.",
      examTakeaway: "Filtered subsets never modify the original `df`. Always use `df.loc[mask, col] = value` for conditional in-place updates, and distinguish between a warning and an error."
    }
  },
  {
    id: "s1-pandas-p4-q2",
    source: "P4 Q2",
    marks: 4,
    type: "MCQ",
    topicId: "preprocessing-pandas",
    subtopicId: "pandas-selection",
    prompt: "Retrieve all records of employees in departments whose average Score is strictly greater than 75. (IT: 85,90; HR: 70,75; Finance: 60,80)",
    options: [
      { key: "A", text: "df[df['Score'] > 75]" },
      { key: "B", text: "df.groupby('Department').filter(lambda x: x['Score'].mean() > 75)" },
      { key: "C", text: "df[df.groupby('Department')['Score'].transform('mean') >= 75]" },
      { key: "D", text: "df.groupby('Department').apply(lambda x: x[x['Score'] > 75])" }
    ],
    correctAnswers: ["B"],
    needsVerification: true,
    verificationNote: "On the specific numbers given (IT mean = 87.5, HR mean = 72.5, Finance mean = 70), option (C) with `>= 75` returns the exact same rows as option (B) with `> 75`. However, the official key is (B) because the problem statement explicitly says 'strictly greater than 75'.",
    explanation: {
      whyCorrect: "Let's check the department averages: IT = $(85 + 90)/2 = 87.5$, HR = $(70 + 75)/2 = 72.5$, Finance = $(60 + 80)/2 = 70.0$. `groupby('Department').filter(lambda x: x['Score'].mean() > 75)` evaluates the group-level condition **strictly greater than 75** (`> 75`) for each department and returns **all original rows** belonging to qualifying departments — here, both IT employee rows (`85` and `90`).",
      distractors: {
        "A": "Incorrect — `df[df['Score'] > 75]` filters **individual employee rows**, not departments. It would mistakenly keep the Finance employee with Score `80` even though Finance's average is only `70.0`.",
        "C": "Incorrect (condition mismatch) — Although `transform('mean')` is a valid group-level pattern, this option uses `>= 75` (at least 75) instead of `> 75` (strictly greater than 75). If a department had an average of exactly `75.0`, option (C) would wrongly include it.",
        "D": "Incorrect — `apply(lambda x: x[x['Score'] > 75])` filters individual rows inside each group rather than keeping whole groups based on the group mean. It drops no qualifying department logic and would return IT (`85, 90`) plus Finance (`80`)."
      },
      underlyingConcept: "`groupby().filter(func)` performs SQL's `HAVING` clause: `func` receives each group DataFrame and returns a single boolean (`True`/`False`) determining whether **all** rows of that group are kept. By contrast, `transform()` broadcasts a group statistic back to every row index so you can write a boolean mask like `df[df.groupby('Department')['Score'].transform('mean') > 75]`.",
      examTakeaway: "Match two things on groupby questions: (1) group-level filtering (`filter` / `transform` mean) vs row-level filtering, and (2) strict (`>`) vs inclusive (`>=`) inequality."
    }
  },
  {
    id: "s1-pandas-p1-q188",
    source: "P1 Q188",
    marks: 1,
    type: "MSQ",
    topicId: "preprocessing-pandas",
    subtopicId: "pandas-selection",
    prompt: "Which snippets select Name and Maths for students in Section 'B'?",
    options: [
      { key: "A", text: "df[df['Section']=='B'][['Name','Maths']]" },
      { key: "B", text: "df.loc[df['Section']=='B', ['Name','Maths']]" },
      { key: "C", text: "df.query(\"Section == 'B'\")['Name','Maths']" },
      { key: "D", text: "df['Section'=='B'][['Name','Maths']]" }
    ],
    correctAnswers: ["A", "B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Both (A) and (B) correctly filter rows where `Section == 'B'` and pass a **list of column names** `['Name', 'Maths']` (double brackets `[[...]]` in (A), or list as second indexer to `.loc[rows, cols]` in (B)). Option (B) using `.loc` is preferred idiomatic Pandas because it performs row and column selection in a single step.",
      distractors: {
        "C": "Incorrect — Although `df.query(\"Section == 'B'\")` is valid for row filtering, indexing the result with `['Name','Maths']` passes a **tuple** `('Name', 'Maths')` instead of a list `[['Name', 'Maths']]`, causing Pandas to raise `KeyError: ('Name', 'Maths')`.",
        "D": "Incorrect — `'Section' == 'B'` compares two literal strings in Python and evaluates immediately to the boolean `False`. Pandas then executes `df[False]`, raising `KeyError: False`."
      },
      underlyingConcept: "In Pandas `df[...]`, a single bracket containing comma-separated names like `df['a', 'b']` is interpreted by Python as a single tuple key `df[('a', 'b')]` (used for MultiIndex lookups), NOT two columns. Multiple columns always require a Python list inside the brackets: `df[['a', 'b']]`. Similarly, column comparisons must reference the Series `df['col']`, never the string literal `'col'`.",
      examTakeaway: "Count the brackets carefully: multiple columns need `[['a', 'b']]` after `df[...]`, and `.loc[row_mask, ['a', 'b']]` is the cleanest single-step selector."
    }
  },

  /* =========================================================
     1.2 Missing values and imputation (5 Q)
     ========================================================= */
  {
    id: "s1-missing-p1-q189",
    source: "P1 Q189",
    marks: 2,
    type: "MCQ",
    topicId: "preprocessing-pandas",
    subtopicId: "missing-imputation",
    prompt: "Which drops all rows where Maths is missing?",
    options: [
      { key: "A", text: "df.dropna(subset=['Maths'])" },
      { key: "B", text: "df.dropna(how='any')" },
      { key: "C", text: "df[df['Maths'].isnull()]" },
      { key: "D", text: "df.dropna(axis=1, subset=['Maths'])" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`df.dropna(subset=['Maths'])` defaults to `axis=0` (drop rows) and uses `subset=['Maths']` to inspect **only** the `'Maths'` column for `NaN`/`None` values. Rows where `'Maths'` is present remain untouched even if other columns (like `'Science'`) contain missing values.",
      distractors: {
        "B": "Incorrect — `df.dropna(how='any')` checks **every column** in the DataFrame and drops any row containing at least one `NaN` anywhere, removing rows where `'Maths'` is valid but another column is missing.",
        "C": "Incorrect — `df[df['Maths'].isnull()]` does the exact opposite: it **keeps only** the rows where `'Maths'` is missing (you would need `~` / `.notnull()` to keep non-missing rows).",
        "D": "Incorrect — `axis=1` tells `dropna` to drop **columns** instead of rows (and `subset` specifies **row** index labels when `axis=1`, which would raise a `KeyError` if `'Maths'` is a column name)."
      },
      underlyingConcept: "`DataFrame.dropna(axis=0, how='any', thresh=None, subset=None, inplace=False)` operates along rows (`axis=0`) by default and returns a new DataFrame unless `inplace=True`. The `subset` parameter narrows the missing-value check strictly to the listed labels along the orthogonal axis.",
      examTakeaway: "`subset=['col']` targets specific columns while `axis=0` (default) drops rows; `isnull()` selects missing rows unless negated with `~`."
    }
  },
  {
    id: "s1-missing-p1-q190",
    source: "P1 Q190",
    marks: 2,
    type: "MSQ",
    topicId: "preprocessing-pandas",
    subtopicId: "missing-imputation",
    prompt: "Create Total = Maths + Science treating missing as 0. Which work?",
    options: [
      { key: "A", text: "df[['Maths','Science']].fillna(0).sum(axis=1)" },
      { key: "B", text: "df.Maths.add(df.Science, fill_value=0)" },
      { key: "C", text: "df['Maths'] + df['Science']" },
      { key: "D", text: "df.assign(Total=lambda x: x['Maths'].add(x['Science'], fill_value=0))" }
    ],
    correctAnswers: ["A", "B", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Options (A), (B), and (D) all replace missing operands with `0` during addition:\n- **(A)**: `fillna(0)` turns every `NaN` in `Maths` and `Science` to `0`, then `.sum(axis=1)` sums horizontally across each row.\n- **(B)**: `Series.add(other, fill_value=0)` fills a missing value on one side with `0` before adding (note: if *both* are `NaN`, `Series.add` leaves it `NaN`, though the official key accepts it as treating missing as 0).\n- **(D)**: `df.assign(Total=...)` returns a new DataFrame containing the new `Total` column computed with the same `Series.add(..., fill_value=0)` logic.",
      distractors: {
        "C": "Incorrect — In Python/NumPy/Pandas, standard arithmetic `+` propagates `NaN`: `85 + NaN = NaN` and `NaN + 90 = NaN`, so any row missing either subject gets `Total = NaN` instead of treating the missing score as `0`."
      },
      underlyingConcept: "IEEE 754 floating-point arithmetic mandates that `NaN` combined with any finite number yields `NaN`. Pandas provides safe arithmetic methods (`.add()`, `.sub()`, `.mul()`, `.div()`) accepting `fill_value` to substitute missing values on one side, as well as `sum(axis=1, skipna=True)` (which skips `NaN`s — giving `0` even if both are `NaN`). Note the subtle edge case: if both `Maths` and `Science` are `NaN`, (A) produces `0.0` while (B) and (D) produce `NaN`.",
      examTakeaway: "Plain `+` always propagates `NaN`. Remember `.add(other, fill_value=0)` and `.fillna(0).sum(axis=1)` for missing-safe row additions."
    }
  },
  {
    id: "s1-missing-p3-q8",
    source: "P3 Q8",
    marks: 2,
    type: "MCQ",
    topicId: "preprocessing-pandas",
    subtopicId: "missing-imputation",
    prompt: "Impute: Age = mean Age of each Department; Salary = median of whole column. Which code is correct?",
    code: "Age: [25, nan, 30, 28, nan, 22] Dept: HR, IT, HR, Finance, IT, Finance",
    codeLang: "text",
    options: [
      { key: "A", text: "Age filled by overall mean, Salary by median" },
      { key: "B", text: "Age by groupby('Department')['Age'].apply(lambda x: x.fillna(x.mean())); Salary fillna(median)" },
      { key: "C", text: "SimpleImputer(median) on both" },
      { key: "D", text: "groupby transform with Salary mean" }
    ],
    correctAnswers: ["B"],
    needsVerification: true,
    verificationNote: "In the sample data, IT has NO observed Age values (both IT entries are `nan`), so option (B) leaves IT's Age as `NaN` (since `mean([nan, nan])` is `nan`). Also, in modern Pandas `groupby(...).transform(lambda s: s.fillna(s.mean()))` is safer than `.apply(...)` because `apply` may return a MultiIndex.",
    explanation: {
      whyCorrect: "The specification asks for two different imputation strategies: (1) **group-wise mean** for `Age` grouped by `Department`, and (2) **global column median** for `Salary`. Option (B) applies `fillna(x.mean())` separately per department group for `Age`, and uses `fillna(df['Salary'].median())` across the entire `Salary` column.",
      distractors: {
        "A": "Incorrect — Fills `Age` with the **overall (global) mean** across all departments rather than computing each department's own mean age.",
        "C": "Incorrect — `SimpleImputer(strategy='median')` computes a single global column median per column; it ignores `Department` grouping and uses the median instead of the mean for `Age`.",
        "D": "Incorrect — Applies group-wise **mean** to `Salary`, violating both requirements (Salary must use the global **median**, and Age must use group-wise mean)."
      },
      underlyingConcept: "Group-wise imputation preserves subgroup distributions when missingness depends on a categorical grouping variable (MAR: Missing At Random). In Pandas, the idiomatic pattern is `df['Age'] = df.groupby('Department')['Age'].transform(lambda s: s.fillna(s.mean()))`. If an entire group has only `NaN` values, its group mean is `NaN`, so you must chain a fallback (e.g. `.fillna(df['Age'].mean())`) in production.",
      examTakeaway: "Match each column's exact scope (per-group vs global) and statistic (mean vs median), and remember `transform` avoids MultiIndex alignment surprises."
    }
  },
  {
    id: "s1-missing-p3-q7",
    source: "P3 Q7",
    marks: 2,
    type: "NAT",
    topicId: "preprocessing-pandas",
    subtopicId: "missing-imputation",
    prompt: "KNNImputer(n_neighbors=2): compute the missing value (?).",
    code: "Row F1 F2 F3\nA    2  5  9\nB    4  3  7\nC    6  4  ?\nD    8  6  5",
    codeLang: "text",
    correctValue: 6,
    tolerance: 0.01,
    answerDisplay: "6",
    unitHint: "Enter the imputed numeric value for row C, column F3.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Row `C` is missing `F3`, so `KNNImputer` measures Euclidean distance to all other rows that have `F3` using the shared observed coordinates `(F1, F2) = (6, 4)`:\n- $d(C, A) = \\sqrt{(6-2)^2 + (4-5)^2} = \\sqrt{16 + 1} = \\sqrt{17} \\approx 4.12$\n- $d(C, B) = \\sqrt{(6-4)^2 + (4-3)^2} = \\sqrt{4 + 1} = \\sqrt{5} \\approx 2.24$\n- $d(C, D) = \\sqrt{(6-8)^2 + (4-6)^2} = \\sqrt{4 + 4} = \\sqrt{8} \\approx 2.83$\n\nThe `n_neighbors=2` closest rows are **B** ($2.24$) and **D** ($2.83$). Since default `weights='uniform'`, the imputed value is the simple mean of their `F3` values:\n$$\\hat{F}_3(C) = \\frac{7 + 5}{2} = 6$$",
      commonTraps: [
        "Taking the global mean of `F3`: $(9 + 7 + 5)/3 = 7$ — that is `SimpleImputer`, not `KNNImputer`.",
        "Forgetting to exclude `F3` from the distance calculation or trying to compute distance using row `C` itself.",
        "Using Manhattan distance instead of Euclidean distance (note: here Manhattan gives $d(C,B)=3$, $d(C,D)=4$, $d(C,A)=5$, which happens to select the same two neighbors, though that won't always hold!)."
      ],
      underlyingConcept: "Scikit-learn's `KNNImputer` uses `nan_euclidean_distances`, computing squared differences across coordinates present in **both** rows and scaling by $\\frac{\\text{total features}}{\\text{shared present features}}$. Because all candidates share the exact same 2 observed features `(F1, F2)` here, the scaling factor $\\sqrt{3/2}$ is identical for every pair and doesn't change neighbor ranking.",
      examTakeaway: "Drop the missing column, compute Euclidean distance on shared observed features, pick the $k$ smallest distances, and average (or distance-weight) their target column values."
    }
  },
  {
    id: "s1-missing-p4-q13",
    source: "P4 Q13",
    marks: 4,
    type: "NAT",
    topicId: "preprocessing-pandas",
    subtopicId: "missing-imputation",
    prompt: "KNNImputer(n_neighbors=2, weights='uniform'). Imputed X[0,2]?",
    code: "X = [[1,2,nan],[2,4,6],[1,3,5],[8,9,4],[3,5,7]]",
    codeLang: "python",
    correctValue: 5.5,
    tolerance: 0.01,
    answerDisplay: "5.50",
    unitHint: "Enter the imputed numeric value (2 decimals).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Row 0 is `[1, 2, nan]`. Compute squared Euclidean distances on the present coordinates `(F1, F2) = (1, 2)` to every other row:\n- Row 1 `(2, 4)`: $(2-1)^2 + (4-2)^2 = 1 + 4 = 5$ ($d \\approx 2.24$)\n- Row 2 `(1, 3)`: $(1-1)^2 + (3-2)^2 = 0 + 1 = 1$ ($d = 1.00$)\n- Row 3 `(8, 9)`: $(8-1)^2 + (9-2)^2 = 49 + 49 = 98$ ($d \\approx 9.90$)\n- Row 4 `(3, 5)`: $(3-1)^2 + (5-2)^2 = 4 + 9 = 13$ ($d \\approx 3.61$)\n\nThe 2 nearest neighbors are **Row 2** (`F3 = 5`, $d^2 = 1$) and **Row 1** (`F3 = 6`, $d^2 = 5$). With `weights='uniform'`, average their `F3` values:\n$$\\hat{X}_{0,2} = \\frac{5 + 6}{2} = 5.50$$",
      commonTraps: [
        "Using `weights='distance'` by mistake: that would give $\\frac{5/1 + 6/\\sqrt{5}}{1/1 + 1/\\sqrt{5}} \\approx 5.31$ instead of `5.50`.",
        "Computing row-index order instead of distance order — Row 3 (`F3=4`) is very far away ($d^2=98$).",
        "Averaging all 4 observed values in column 2: $(6 + 5 + 4 + 7)/4 = 5.5$ — coincidentally equal to `5.5` here! Always compute the exact distances on exams so coincidences don't mask a wrong method."
      ],
      underlyingConcept: "`KNNImputer` avoids taking square roots just to rank neighbors since $\\sqrt{\\cdot}$ is strictly increasing. Using squared Euclidean distances $d^2 = \\sum (x_j - y_j)^2$ is faster and less error-prone during timed exams when `weights='uniform'`.",
      examTakeaway: "When `weights='uniform'`, skip the square roots and just rank by squared distance on the shared coordinates, then take the plain mean of the $k$ nearest values."
    }
  },

  /* =========================================================
     1.3 Impute then scale (2 Q)
     ========================================================= */
  {
    id: "s1-impscale-p4-q9",
    source: "P4 Q9",
    marks: 3,
    type: "NAT",
    topicId: "preprocessing-pandas",
    subtopicId: "impute-then-scale",
    prompt: "Pipeline: SimpleImputer(mean) then StandardScaler. Value of X_out[0,0]?",
    code: "X = [[2],[4],[nan],[8],[6]]",
    codeLang: "python",
    correctValue: -1.5,
    tolerance: 0.01,
    answerDisplay: "-1.5",
    unitHint: "Enter the standardized value (signed decimal).",
    needsVerification: false,
    explanation: {
      whyCorrect: "Follow the pipeline sequentially:\n1. **SimpleImputer(strategy='mean')**: Mean of observed values `{2, 4, 8, 6}` is $\\mu = \\frac{2+4+8+6}{4} = \\frac{20}{4} = 5$. Replacing `nan` gives `[2, 4, 5, 8, 6]`.\n2. **StandardScaler**: Uses **all $n=5$ imputed rows** and **population** variance (`ddof=0`):\n   - Mean remains $\\mu = 5$.\n   - Population variance: $\\sigma^2 = \\frac{(2-5)^2 + (4-5)^2 + (5-5)^2 + (8-5)^2 + (6-5)^2}{5} = \\frac{9+1+0+9+1}{5} = \\frac{20}{5} = 4$.\n   - Population std: $\\sigma = \\sqrt{4} = 2$.\n3. **Transform `X[0,0] = 2`**:\n   $$z = \\frac{2 - 5}{2} = -1.5$$",
      commonTraps: [
        "Using sample std (`ddof=1`, dividing by $n-1=4$): gives $\\sigma = \\sqrt{5} \\approx 2.236$ and $z = -1.34$, which does NOT match scikit-learn's `StandardScaler`.",
        "Computing variance over only the 4 original non-NaN rows (dividing by 4) instead of the 5 rows seen by `StandardScaler` after imputation.",
        "Forgetting the negative sign: `2` is *below* the mean `5`, so its z-score must be negative (`-1.5`)."
      ],
      underlyingConcept: "Mean imputation leaves the sample mean $\\mu$ completely unchanged while shrinking the variance (because the imputed entry contributes `0` to the numerator $\\sum (x_i - \\mu)^2$ while increasing the denominator from $4$ to $5$). Scikit-learn's `StandardScaler` always uses `numpy.std(..., ddof=0)` — the **population** standard deviation.",
      examTakeaway: "`StandardScaler` ALWAYS divides variance by $n$ (population std, `ddof=0`), and it runs strictly on the *imputed* $n$-row array."
    }
  },
  {
    id: "s1-impscale-p1-q180",
    source: "P1 Q180",
    marks: 3,
    type: "MSQ",
    topicId: "preprocessing-pandas",
    subtopicId: "impute-then-scale",
    prompt: "Pipeline: SimpleImputer(mean) then StandardScaler. Which snippets are correct?",
    options: [
      { key: "A", text: "Pipeline(steps=[('imputer',SimpleImputer('mean')),('scaler',StandardScaler())])" },
      { key: "B", text: "make_pipeline(SimpleImputer(strategy='mean'), StandardScaler())" },
      { key: "C", text: "Pipeline with scaler first, then imputer(median)" },
      { key: "D", text: "Pipeline([('scaler',StandardScaler())]).fit_transform(X)" }
    ],
    correctAnswers: ["A", "B"],
    needsVerification: true,
    verificationNote: "KEY CONFLICT DETECTED: The official exam key marks BOTH (A) and (B) correct. However, in actual scikit-learn, option (A) raises `TypeError: SimpleImputer.__init__() takes 1 positional argument but 2 were given` because `strategy` is a keyword-only parameter! As printed, only (B) executes without error. Confirm with the instructor/paper setter.",
    explanation: {
      whyCorrect: "The exam key marks **(A)** and **(B)** because both place `SimpleImputer` (with mean strategy) *before* `StandardScaler` in the pipeline. `Pipeline(steps=[...])` requires explicit `(name, estimator)` tuples, while `make_pipeline(...)` automatically names each step after its lowercased class name (`'simpleimputer'`, `'standardscaler'`).\n\n*Important Python/sklearn caveat:* In real scikit-learn (verified on sklearn 1.x), `SimpleImputer('mean')` in **(A)** raises a `TypeError` because all `SimpleImputer` parameters are keyword-only (`SimpleImputer(strategy='mean')`). Keep this flagged for manual verification!",
      distractors: {
        "C": "Incorrect — Reverses the required order (scales before imputing, leaving `NaN`s in the scaler calculation) AND uses `median` instead of the requested `mean` strategy.",
        "D": "Incorrect — Completely omits the `SimpleImputer` step; it only runs `StandardScaler()`."
      },
      underlyingConcept: "Both `Pipeline(steps=[...])` and `make_pipeline(...)` chain transformers sequentially so each step's `fit_transform` output feeds the next step. Since scikit-learn 0.24+/1.x, most estimator constructors enforce keyword-only arguments (`def __init__(self, *, strategy='mean', ...)`) to prevent accidental positional mistakes.",
      examTakeaway: "Order matters: **impute → scale**. Also remember in real code that `SimpleImputer(strategy='mean')` requires the keyword `strategy=` — positional `SimpleImputer('mean')` raises `TypeError`."
    }
  },

  /* =========================================================
     SECTION 2: FEATURE ENGINEERING
     2.1 Scaling and variance threshold (5 Q)
     ========================================================= */
  {
    id: "s2-scaling-p3-q15",
    source: "P3 Q15",
    marks: 2,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "scaling-variance",
    prompt: "Output of the code? (round to 2 decimals)",
    code: "X=[[2],[6],[10],[14]]\nscaler=MinMaxScaler((0,1)).fit(X)\nprint(scaler.transform([[8]]))",
    codeLang: "python",
    correctValue: 0.5,
    tolerance: 0.01,
    answerDisplay: "0.5",
    unitHint: "Enter the transformed numeric value (rounded to 2 decimals).",
    needsVerification: false,
    explanation: {
      whyCorrect: "From the fitted training matrix `X = [[2], [6], [10], [14]]`, `MinMaxScaler` learns $x_{\\min} = 2$ and $x_{\\max} = 14$. Applying the scaling formula with `feature_range=(0, 1)` to the new point `x = 8`:\n$$x' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}} = \\frac{8 - 2}{14 - 2} = \\frac{6}{12} = 0.5$$",
      commonTraps: [
        "Re-fitting the scaler on `[[8]]` instead of calling `.transform([[8]])`: that would divide by `max - min = 0` and give `0.0`.",
        "Dividing by $x_{\\max} = 14$ instead of the range $(x_{\\max} - x_{\\min}) = 12$: gives `8/14 = 0.57` (wrong formula).",
        "Confusing `MinMaxScaler` with `StandardScaler`: `StandardScaler` on `X` gives `(8-8)/std = 0.0` — here `8` happens to be the midpoint (`0.5` in MinMax, `0.0` in Standard)."
      ],
      underlyingConcept: "`MinMaxScaler(feature_range=(a, b))` maps data linearly via $x_{\\text{std}} = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}$ and $x' = x_{\\text{std}} \\cdot (b - a) + a$. Crucially, `transform()` reuses the `data_min_` and `data_max_` stored during `fit()` — test points outside `[min, max]` will map outside `[a, b]` (unless `clip=True`).",
      examTakeaway: "Write down `min_` and `max_` from `fit(X)` first, then substitute the test value into $(x - \\min)/(\\max - \\min)$."
    }
  },
  {
    id: "s2-scaling-p4-q7",
    source: "P4 Q7",
    marks: 3,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "scaling-variance",
    prompt: "Sum of scaled values?",
    code: "X=[[10],[20],[30],[40],[50]]; MinMaxScaler((0,1)).fit_transform(X).sum()",
    codeLang: "python",
    correctValue: 2.5,
    tolerance: 0.01,
    answerDisplay: "2.50",
    unitHint: "Enter the sum of the 5 scaled values.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Here $x_{\\min} = 10$ and $x_{\\max} = 50$, so the range is $50 - 10 = 40$. Scaling each element with $(x - 10)/40$:\n- `10` → `0.00`\n- `20` → `0.25`\n- `30` → `0.50`\n- `40` → `0.75`\n- `50` → `1.00`\n\nSum = $0 + 0.25 + 0.5 + 0.75 + 1 = 2.50$.",
      commonTraps: [
        "Summing the original values (`150`) and dividing by `50` (`3.0`) instead of subtracting `min = 10` first.",
        "Forgetting that `n = 5` equally spaced values scaled to `[0, 1]` always have mean `0.5`, so their sum is $n \\times 0.5 = 2.5$ — not `1.0` (that's L1 normalization!)."
      ],
      underlyingConcept: "Because `MinMaxScaler` is an affine linear map, any symmetric (equally spaced) sequence maps symmetrically onto `[0, 1]` with average `0.5`, giving sum $= n/2$. Unlike probability normalization (which sums to `1`), MinMax scaling fixes only the *endpoints* to `0` and `1`.",
      examTakeaway: "Shortcut for any symmetric array scaled to `[0, 1]`: the mean is `0.5`, so the sum is simply $n \\times 0.5$."
    }
  },
  {
    id: "s2-scaling-p2-q22",
    source: "P2 Q22",
    marks: 4,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "scaling-variance",
    prompt: "Max value of X_scaled after StandardScaler (population variance)?",
    code: "X=[[2,4,30,1],[4,6,20,1],[6,4,30,-1],[8,6,20,-1]]",
    codeLang: "python",
    correctValue: 1.34,
    tolerance: 0.02,
    answerDisplay: "1.34",
    unitHint: "Enter the maximum entry in X_scaled (2 decimals).",
    needsVerification: false,
    explanation: {
      whyCorrect: "`StandardScaler` standardizes each column **independently** using population variance ($\\div n$, where $n = 4$):\n- **Column 1** `[2, 4, 6, 8]`: $\\mu = 5$, $\\sigma^2 = \\frac{(2-5)^2+(4-5)^2+(6-5)^2+(8-5)^2}{4} = \\frac{9+1+1+9}{4} = 5$, $\\sigma = \\sqrt{5} \\approx 2.2361$. Max z-score: $\\frac{8 - 5}{\\sqrt{5}} = \\frac{3}{\\sqrt{5}} \\approx 1.3416 \\approx 1.34$.\n- **Column 2** `[4, 6, 4, 6]`: symmetric two-value column → values map to `[-1, +1]`, max = `1.0`.\n- **Column 3** `[30, 20, 30, 20]`: symmetric two-value column → values map to `[+1, -1]`, max = `1.0`.\n- **Column 4** `[1, 1, -1, -1]`: symmetric two-value column → values map to `[+1, -1]`, max = `1.0`.\n\nAcross the entire scaled matrix, the maximum value is **1.34**.",
      commonTraps: [
        "Picking `30` from Column 3 because it has the largest raw value: standardization erases units/scale, and a balanced two-value column always standardizes to `±1` regardless of magnitude!",
        "Using sample variance (`ddof=1`, dividing by 3): gives $\\sigma = \\sqrt{20/3} \\approx 2.582$ and max $= 3/2.582 \\approx 1.16$ (wrong for `StandardScaler`).",
        "Computing a single global mean and std over all 16 entries instead of column-by-column."
      ],
      underlyingConcept: "Standardization operates **feature-wise (axis=0)**. Any column taking only two equally frequent values `{a, b}` always maps exactly to `{-1, +1}` because every value is at distance `|a-b|/2` from the mean. Columns with values spread at unequal distances from the mean can exceed `|z| = 1`.",
      examTakeaway: "Always spot balanced 2-value columns first (they instantly become `±1`), then compute $z_{\\max}$ only for the remaining columns using `ddof=0`."
    }
  },
  {
    id: "s2-scaling-p2-q23",
    source: "P2 Q23",
    marks: 5,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "scaling-variance",
    prompt: "VarianceThreshold(threshold=0.3). How many features remain? (Same X as P2 Q22 above.)",
    code: "X = [[2,4,30,1],[4,6,20,1],[6,4,30,-1],[8,6,20,-1]]\nVarianceThreshold(threshold=0.3).fit_transform(X)",
    codeLang: "python",
    correctValue: 4,
    tolerance: 0.01,
    answerDisplay: "4",
    unitHint: "Enter the integer number of features remaining.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute the population variance ($\\frac{1}{n}\\sum(x_i - \\mu)^2$, with $n=4$) of each column:\n- **col 1** `[2, 4, 6, 8]`: $\\mu = 5$, $\\mathrm{Var} = (9+1+1+9)/4 = \\mathbf{5.0} > 0.3$ ✓\n- **col 2** `[4, 6, 4, 6]`: $\\mu = 5$, $\\mathrm{Var} = (1+1+1+1)/4 = \\mathbf{1.0} > 0.3$ ✓\n- **col 3** `[30, 20, 30, 20]`: $\\mu = 25$, $\\mathrm{Var} = (25+25+25+25)/4 = \\mathbf{25.0} > 0.3$ ✓\n- **col 4** `[1, 1, -1, -1]`: $\\mu = 0$, $\\mathrm{Var} = (1+1+1+1)/4 = \\mathbf{1.0} > 0.3$ ✓\n\nAll 4 columns have variance strictly greater than `0.3`, so **4** features remain.",
      commonTraps: [
        "Confusing `VarianceThreshold` with correlation or target importance — it is strictly unsupervised and checks only raw column variance.",
        "Running `VarianceThreshold` on `X_scaled` instead of raw `X` — although even after `StandardScaler`, every non-constant column has variance `1.0 > 0.3`, so all 4 would still remain here!"
      ],
      underlyingConcept: "`VarianceThreshold(threshold=t)` is a simple unsupervised feature selector that drops features whose variance across training samples satisfies $\\mathrm{Var}(X_j) \\le t$. Because it uses raw feature variance, its behavior depends on feature scale — always inspect units carefully before picking a non-zero threshold.",
      examTakeaway: "`VarianceThreshold` keeps a feature iff population variance is **strictly greater** than `threshold` (`>`). Zero-variance (constant) columns are dropped at the default `threshold=0.0`."
    }
  },
  {
    id: "s2-scaling-p4-q3",
    source: "P4 Q3",
    marks: 4,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "scaling-variance",
    prompt: "VarianceThreshold(threshold=0.5). Features remaining?",
    code: "X=[[0,2,0,3],[0,1,4,3],[0,1,1,3]]",
    codeLang: "python",
    options: [
      { key: "A", text: "0" },
      { key: "B", text: "1" },
      { key: "C", text: "2" },
      { key: "D", text: "3" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Compute the population variance ($n=3$) of each of the 4 columns:\n- **col 1** `[0, 0, 0]`: constant → $\\mathrm{Var} = \\mathbf{0.00} \\le 0.5$ (dropped)\n- **col 2** `[2, 1, 1]`: $\\mu = 4/3$, $\\mathrm{Var} = \\frac{(2/3)^2 + (-1/3)^2 + (-1/3)^2}{3} = \\frac{6/9}{3} = \\frac{2}{9} \\approx \\mathbf{0.222} \\le 0.5$ (dropped)\n- **col 3** `[0, 4, 1]`: $\\mu = 5/3$, $\\mathrm{Var} = \\frac{(-5/3)^2 + (7/3)^2 + (-2/3)^2}{3} = \\frac{25+49+4}{27} = \\frac{78}{27} \\approx \\mathbf{2.889} > 0.5$ (KEPT)\n- **col 4** `[3, 3, 3]`: constant → $\\mathrm{Var} = \\mathbf{0.00} \\le 0.5$ (dropped)\n\nOnly **col 3** exceeds `0.5`, so **1** feature remains.",
      distractors: {
        "A": "Incorrect — Misses col 3 (`[0, 4, 1]`), whose wide spread gives variance `2.89`, well above `0.5`.",
        "C": "Incorrect — Typically happens if you assume any non-constant column survives (forgetting col 2 has variance only `0.222 < 0.5`) or accidentally divide col 2's sum of squares by `1` instead of `3`.",
        "D": "Incorrect — Would require keeping col 2 and one constant column; constant columns always have variance `0`."
      },
      underlyingConcept: "A useful quick formula for population variance is $\\mathrm{Var}(X) = \\mathbb{E}[X^2] - (\\mathbb{E}[X])^2$. For col 2 `[2, 1, 1]`: $\\frac{4+1+1}{3} - (\\frac{4}{3})^2 = 2 - \\frac{16}{9} = \\frac{2}{9} \\approx 0.222$. This avoids fractional deviations under time pressure.",
      examTakeaway: "Use the shortcut $\\mathrm{Var} = \\overline{x^2} - \\bar{x}^2$ for columns with awkward fractional means, and drop constant columns immediately."
    }
  },

  /* =========================================================
     2.2 Encoding and ColumnTransformer (3 Q)
     ========================================================= */
  {
    id: "s2-enc-p3-q3",
    source: "P3 Q3",
    marks: 1,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "encoding-columntransformer",
    prompt: "Shape of X after ColumnTransformer?",
    code: "Age, Gender(M,F,M), Income (3 rows)\n('num',StandardScaler(),['Age','Income']), ('cat',OneHotEncoder(drop='first'),['Gender'])",
    codeLang: "text",
    options: [
      { key: "A", text: "(3,2)" },
      { key: "B", text: "(3,3)" },
      { key: "C", text: "(3,4)" },
      { key: "D", text: "(4,3)" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`ColumnTransformer` keeps the number of rows unchanged (`3` rows) and horizontally concatenates the outputs of each transformer:\n- `'num'`: `StandardScaler()` on `['Age', 'Income']` → **2** columns.\n- `'cat'`: `OneHotEncoder(drop='first')` on `['Gender']` (2 distinct categories: `'F'`, `'M'`) → $k - 1 = 2 - 1 = \\mathbf{1}$ dummy column.\n\nTotal columns = $2 + 1 = 3$, so output shape is **`(3, 3)`**.",
      distractors: {
        "A": "Incorrect — Drops the entire `'Gender'` column (`2 + 0 = 2`). `drop='first'` drops only the *first category's* dummy column, leaving $k - 1 = 1$ column.",
        "C": "Incorrect — Forgets `drop='first'`, counting both `'F'` and `'M'` columns (`2 + 2 = 4`).",
        "D": "Incorrect — Transposes `(rows, cols)` into `(cols, rows)` or invents a 4th row; transformers never add rows."
      },
      underlyingConcept: "With `OneHotEncoder(drop='first')`, a categorical feature with $k$ unique categories produces $k - 1$ binary indicator columns to avoid perfect multicollinearity (the **dummy variable trap**) in unregularized linear models. The dropped category is implicitly represented when all $k - 1$ indicators are `0`.",
      examTakeaway: "Count output columns per transformer: numeric passthrough/scaler keeps $m$ cols; `OneHotEncoder(drop='first')` yields $k - 1$ cols. Rows never change."
    }
  },
  {
    id: "s2-enc-p3-q11",
    source: "P3 Q11",
    marks: 2,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "encoding-columntransformer",
    prompt: "Sparsity (% zeros) of one_hot?",
    code: "words = ['apple','banana','cherry','date','mango'] (5x1)\nOneHotEncoder(sparse_output=False).fit_transform(words)",
    codeLang: "python",
    correctValue: 80,
    tolerance: 0.01,
    answerDisplay: "80.00",
    unitHint: "Enter the percentage of zero entries (without the % sign).",
    needsVerification: false,
    explanation: {
      whyCorrect: "There are $5$ rows and $k = 5$ distinct fruit categories, so `OneHotEncoder(sparse_output=False)` outputs a $5 \\times 5$ matrix containing $25$ total entries. Each row has exactly one `1` and $4$ zeros (in fact it is the $5 \\times 5$ identity matrix, since the words are already sorted alphabetically!).\n- Total `1`s = $5$\n- Total `0`s = $25 - 5 = 20$\n- Sparsity = $\\frac{20}{25} \\times 100\\% = \\mathbf{80.00\\%}$.",
      commonTraps: [
        "Reporting density (`20%`, fraction of ones) instead of sparsity (`80%`, fraction of zeros).",
        "Entering the proportion `0.8` instead of percentage `80` — pay attention to `(% zeros)` in the question."
      ],
      underlyingConcept: "For a single categorical column with $k$ unique categories, every row is encoded as a one-hot vector with one `1` and $k - 1$ zeros. Thus sparsity is always $\\frac{k - 1}{k} = 1 - \\frac{1}{k}$, independent of how many rows exist (even with 1,000 rows!). That is why `OneHotEncoder` defaults to `sparse_output=True` (CSR matrix) to save memory.",
      examTakeaway: "Shortcut: for one categorical column of $k$ unique categories, sparsity is always $\\frac{k-1}{k} \\times 100\\%$. Check whether the prompt asks for `%` or a decimal."
    }
  },
  {
    id: "s2-enc-p3-q30",
    source: "P3 Q30",
    marks: 2,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "encoding-columntransformer",
    prompt: "Output of MultiLabelBinarizer?",
    code: "y_train=[['large','cold'],['small','cold'],['small','hot'],['large','hot']]\nclasses=['cold','hot','large','small']",
    codeLang: "python",
    options: [
      { key: "A", text: "[[1 0 1 0],[1 0 0 1],[0 1 0 1],[0 1 1 0]]" },
      { key: "B", text: "[[0 0],[1 0],...]" },
      { key: "C", text: "[[1 0 1 0 0 1 0 0],...]" },
      { key: "D", text: "[[1 0][1 0],...]" }
    ],
    correctAnswers: ["A"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`MultiLabelBinarizer(classes=['cold','hot','large','small'])` creates 4 binary columns in the exact order specified: `[cold, hot, large, small]`.\n- Row 1 `['large', 'cold']` → cold=1, hot=0, large=1, small=0 → `[1 0 1 0]`\n- Row 2 `['small', 'cold']` → cold=1, hot=0, large=0, small=1 → `[1 0 0 1]`\n- Row 3 `['small', 'hot']`  → cold=0, hot=1, large=0, small=1 → `[0 1 0 1]`\n- Row 4 `['large', 'hot']`  → cold=0, hot=1, large=1, small=0 → `[0 1 1 0]`\n\nThis matches **(A)** identically.",
      distractors: {
        "B": "Incorrect — Only 2 columns per row, which would discard half of the 4 distinct class labels.",
        "C": "Incorrect — Shows 8 columns per row, as if creating 4 classes per position (treating it like two separate one-hot encoders) rather than a single shared multi-label vocabulary of 4 classes.",
        "D": "Incorrect — Malformed shape/syntax with only 2 columns per sub-array and missing commas."
      },
      underlyingConcept: "Unlike `LabelBinarizer` or `OneHotEncoder` (single label per feature), `MultiLabelBinarizer` handles samples that carry **sets/lists of multiple labels simultaneously**. Each sample produces a single binary row of length `len(classes_)`, with `1` at every index whose label appears in that sample.",
      examTakeaway: "Write the column header `classes` at the top and place a `1` under every label present in each row's list — row order within the input sublist doesn't matter."
    }
  },

  /* =========================================================
     2.3 Text vectorizers (6 Q)
     ========================================================= */
  {
    id: "s2-text-p1-q187",
    source: "P1 Q187",
    marks: 2,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "Sum of all values in X_array?",
    code: "corpus=['This is the first document','This document is the second document']\nCountVectorizer(lowercase=True).fit_transform(corpus).toarray()",
    codeLang: "python",
    correctValue: 11,
    tolerance: 0.01,
    answerDisplay: "11",
    unitHint: "Enter the integer sum of all entries in the count matrix.",
    needsVerification: false,
    explanation: {
      whyCorrect: "In a `CountVectorizer` matrix (with default `binary=False`), every entry counts occurrences of a token in a document, so the sum of **all** entries equals the **total number of extracted tokens** across the corpus:\n- Doc 1: `['this', 'is', 'the', 'first', 'document']` → **5** tokens (all have ≥ 2 characters).\n- Doc 2: `['this', 'document', 'is', 'the', 'second', 'document']` → **6** tokens (notice `'document'` appears twice, contributing count `2`).\n\nTotal sum = $5 + 6 = \\mathbf{11}$.",
      commonTraps: [
        "Counting **unique vocabulary size** (`6`: `document, first, is, second, the, this`) instead of summing all counts in `X_array`.",
        "Forgetting to count `'document'` twice in Doc 2 (getting `10` instead of `11`).",
        "Mistaking `'is'` as a dropped stop word: `CountVectorizer` does NOT remove stop words unless `stop_words='english'` is explicitly passed."
      ],
      underlyingConcept: "The default `CountVectorizer` token pattern is `r'(?u)\\b\\w\\w+\\b'`, which keeps words of **2 or more** word characters (dropping 1-letter words like `'a'` or `'I'`) and performs no stop-word removal. Because `binary=False` by default, repeated words increment their cell count, making `X.sum()` equal total corpus tokens.",
      examTakeaway: "`CountVectorizer().fit_transform(corpus).sum()` = total kept tokens (with multiplicity). Only check `binary=True` or 1-letter words/stop_words for exceptions."
    }
  },
  {
    id: "s2-text-p2-q19",
    source: "P2 Q19",
    marks: 4,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "Number of columns in X_tfidf?",
    code: "docs: 'Machine learning models are useful', 'Machine learning techniques are powerful'\nTfidfVectorizer(ngram_range=(1,2))",
    codeLang: "text",
    correctValue: 14,
    tolerance: 0.01,
    answerDisplay: "14",
    unitHint: "Enter the integer number of columns (unique unigrams + bigrams).",
    needsVerification: false,
    explanation: {
      whyCorrect: "The number of columns equals the count of **unique** unigrams plus **unique** bigrams (all lowercased):\n- **Unigrams (7 unique):**\n  1. `machine`, 2. `learning`, 3. `models`, 4. `are`, 5. `useful`, 6. `techniques`, 7. `powerful`\n  *(repeating `machine`, `learning`, `are` are not double-counted)*\n- **Bigrams from Doc 1 (4):**\n  1. `machine learning`, 2. `learning models`, 3. `models are`, 4. `are useful`\n- **New Bigrams from Doc 2 (3):**\n  5. `learning techniques`, 6. `techniques are`, 7. `are powerful`\n  *(`machine learning` already appeared in Doc 1)*\n\nTotal columns = $7 + 4 + 3 = \\mathbf{14}$.",
      commonTraps: [
        "Counting repeated n-grams twice (`machine learning` appears in both docs → mistakenly getting `15`).",
        "Counting only bigrams (`7`) or only unigrams (`7`) instead of the inclusive range `(1, 2)`.",
        "Forgetting to lowercase (`Machine` vs `machine`) — default `lowercase=True` merges them."
      ],
      underlyingConcept: "`TfidfVectorizer` builds the exact same vocabulary as `CountVectorizer`. Each unique n-gram in `ngram_range=(min_n, max_n)` receives one column in the resulting document-term matrix, and duplicates across documents share that column.",
      examTakeaway: "Always list unigrams in a set first, then doc1 bigrams, then only *new* bigrams from doc2. Double-check for shared phrases like `'machine learning'`."
    }
  },
  {
    id: "s2-text-p3-q20",
    source: "P3 Q20",
    marks: 1,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "len(vectorizer.get_feature_names_out())?",
    code: "docs=['apple banana apple','banana orange banana','apple orange fruit']",
    codeLang: "python",
    correctValue: 4,
    tolerance: 0.01,
    answerDisplay: "4",
    unitHint: "Enter the integer vocabulary size.",
    needsVerification: false,
    explanation: {
      whyCorrect: "`get_feature_names_out()` returns the sorted array of **unique** terms in the learned vocabulary. Across all three documents, the unique words (all length ≥ 2) are:\n`['apple', 'banana', 'fruit', 'orange']`\n\nIts length is **4**.",
      commonTraps: [
        "Counting total tokens across all documents (`3 + 3 + 3 = 9`) instead of unique vocabulary terms.",
        "Forgetting that `get_feature_names_out()` returns unique column names, not document count (`3`)."
      ],
      underlyingConcept: "Both `CountVectorizer` and `TfidfVectorizer` represent documents in a vector space whose dimension is $|V|$, the number of distinct tokens satisfying tokenization and `min_df`/`max_df` filters. `len(vectorizer.get_feature_names_out()) == X.shape[1] == len(vectorizer.vocabulary_)`.",
      examTakeaway: "`len(get_feature_names_out())` = number of **unique** tokens = number of columns in the matrix."
    }
  },
  {
    id: "s2-text-p4-q4",
    source: "P4 Q4",
    marks: 4,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "TfidfVectorizer(min_df=2): feature names?",
    code: "docs=['red blue green','red blue','red yellow']",
    codeLang: "python",
    options: [
      { key: "A", text: "['red','blue','green','yellow']" },
      { key: "B", text: "['blue' 'red' 'yellow']" },
      { key: "C", text: "['blue' 'red']" },
      { key: "D", text: "['red','blue','green']" }
    ],
    correctAnswers: ["C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Count each word's **document frequency** (number of documents containing the word):\n- `'red'`: appears in 3 docs (doc 0, 1, 2) → $3 \\ge 2$ ✓\n- `'blue'`: appears in 2 docs (doc 0, 1) → $2 \\ge 2$ ✓\n- `'green'`: appears in 1 doc (doc 0) → $1 < 2$ ✕ (dropped)\n- `'yellow'`: appears in 1 doc (doc 2) → $1 < 2$ ✕ (dropped)\n\n`get_feature_names_out()` returns the surviving terms sorted **alphabetically**: **`['blue' 'red']`**.",
      distractors: {
        "A": "Incorrect — Keeps all 4 terms as if `min_df=1` (and isn't sorted alphabetically).",
        "B": "Incorrect — Keeps `'yellow'`, which only appears in 1 document (`doc 2`), violating `min_df=2`.",
        "D": "Incorrect — Keeps `'green'`, which only appears in 1 document (`doc 0`), violating `min_df=2`."
      },
      underlyingConcept: "Passing an **integer** `min_df=2` means \"ignore terms that appear in **strictly fewer than** 2 documents\" (so `df == 2` is kept!). Passing a **float** (like `min_df=0.5`) represents a minimum *fraction* of documents.",
      examTakeaway: "`min_df=k` (int) keeps terms with document frequency **$\\ge k$**, and sklearn always sorts feature names alphabetically."
    }
  },
  {
    id: "s2-text-p3-q31",
    source: "P3 Q31",
    marks: 2,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "Output of vectorizer.vocabulary_?",
    code: "corpus=['This is the first document.','This document is the second document.']",
    codeLang: "python",
    options: [
      { key: "A", text: "array of sorted names" },
      { key: "B", text: "{'this':5,'is':2,'the':4,'first':1,'document':0,'second':3}" },
      { key: "C", text: "[5,2,4,1,0,3]" },
      { key: "D", text: "count matrix" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "`vectorizer.vocabulary_` is a Python `dict` mapping each lowercased token to its **alphabetically assigned column index**:\n- `'document'` → `0`\n- `'first'` → `1`\n- `'is'` → `2`\n- `'second'` → `3`\n- `'the'` → `4`\n- `'this'` → `5`\n\nPython dictionaries preserve insertion order (order first seen in corpus: `this, is, the, first, document, second`), while their **integer values** match alphabetical sorting. That matches **(B)**.",
      distractors: {
        "A": "Incorrect — An array of sorted feature names is returned by `vectorizer.get_feature_names_out()`, NOT by the `vocabulary_` attribute.",
        "C": "Incorrect — A plain list of column indices has no token keys and is not what `vocabulary_` stores.",
        "D": "Incorrect — The sparse document-term count matrix is returned by `.fit_transform(corpus)` / `.transform(corpus)`, not by `vocabulary_`."
      },
      underlyingConcept: "Note the distinction between sklearn's text vectorizer outputs:\n- `.vocabulary_` → `dict[term -> col_idx]` (indices sorted alphabetically)\n- `.get_feature_names_out()` → `ndarray[str]` (sorted alphabetically)\n- `.fit_transform(docs)` → sparse CSR matrix of shape `(n_docs, n_features)`.",
      examTakeaway: "`vocabulary_` is always a **dict** (`term: alphabetical_index`). Watch the alphabetical index assignment: `document:0, first:1, is:2, second:3, the:4, this:5`."
    }
  },
  {
    id: "s2-text-p2-q25",
    source: "P2 Q25",
    marks: 4,
    type: "MSQ",
    topicId: "feature-engineering",
    subtopicId: "text-vectorizers",
    prompt: "Which statements about CountVectorizer are correct?",
    options: [
      { key: "A", text: "max_df=3 ignores terms with doc frequency strictly greater than 3" },
      { key: "B", text: "ngram_range=(1,2,3) gives uni/bi/trigrams" },
      { key: "C", text: "lowercase=False always increases vocabulary size" },
      { key: "D", text: "binary=True turns non-zero counts to 1" }
    ],
    correctAnswers: ["A", "D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(A) Correct:** An integer `max_df=3` drops any term occurring in **strictly more than 3 documents** (`df > 3`); terms appearing in 1, 2, or 3 documents are kept.\n- **(D) Correct:** When `binary=True`, every non-zero token count is capped/set to `1` (turning bag-of-words counts into presence/absence indicators).",
      distractors: {
        "B": "Incorrect — `ngram_range` accepts strictly a **2-tuple** `(min_n, max_n)`. To extract unigrams, bigrams, and trigrams, you must pass `(1, 3)`. Passing a 3-tuple `(1, 2, 3)` raises `ValueError: too many values to unpack (expected 2)`.",
        "C": "Incorrect — The word **'always'** makes this false. If the corpus is already all-lowercase (or has no mixed-case versions of the same word), `lowercase=False` produces the *exact same* vocabulary size as `lowercase=True`."
      },
      underlyingConcept: "`CountVectorizer` parameters often test edge conditions and exact types: `ngram_range=(min_n, max_n)` defines a closed integer interval, `max_df` and `min_df` use inclusive kept bounds (`min_df <= df <= max_df`), and `binary=True` is helpful when word presence matters more than repetition (e.g. Bernoulli Naive Bayes).",
      examTakeaway: "`ngram_range` is ALWAYS a 2-tuple `(min, max)`, and beware absolute qualifiers like **'always'** in MSQ options."
    }
  },

  /* =========================================================
     2.4 Image preprocessing and augmentation (3 Q)
     ========================================================= */
  {
    id: "s2-img-p2-q8",
    source: "P2 Q8",
    marks: 4,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "image-preprocessing",
    prompt: "Which statement is true?",
    code: "image_0 = np.random.randint(0,256,size=(128,128,3),dtype=np.uint8)\nimage_1 = Image.fromarray(image_0)\nimage_2 = image_1.resize((32,64))\nimage_3 = image_2.convert('L')\nimage_4 = np.array(image_3).flatten()",
    codeLang: "python",
    options: [
      { key: "A", text: "First channel = image_0[:,:,1]" },
      { key: "B", text: "Max pixel intensity is 128" },
      { key: "C", text: "image_1 is a numpy ndarray" },
      { key: "D", text: "Shape of image_4 is (2048,)" }
    ],
    correctAnswers: ["D"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Trace the object type and dimensions step by step:\n1. `image_0`: NumPy array of shape `(128, 128, 3)`, `dtype=uint8` (values `0..255`).\n2. `image_1`: `PIL.Image.Image` object (RGB).\n3. `image_2`: resized to `(width=32, height=64)` (NumPy shape `(64, 32, 3)`).\n4. `image_3`: `convert('L')` converts to 1-channel grayscale (NumPy shape `(64, 32)`).\n5. `image_4`: `.flatten()` collapses the 2D array into a 1D vector of length $64 \\times 32 = \\mathbf{2048}$, shape **`(2048,)`**.",
      distractors: {
        "A": "Incorrect — Python/NumPy indexing is 0-based. The first channel (Red) is `image_0[:, :, 0]`; index `1` is the **second** channel (Green).",
        "B": "Incorrect — `np.random.randint(0, 256, ...)` draws integers in `[0, 255]`, and `uint8` ranges from `0` to `255` — `128` is the spatial height/width, not the max pixel intensity.",
        "C": "Incorrect — `Image.fromarray(...)` converts a NumPy array *into* a `PIL.Image.Image` object, not an `ndarray`."
      },
      underlyingConcept: "Two classic traps appear when mixing NumPy and Pillow (PIL): (1) NumPy stores images as `(height, width, channels)` whereas PIL's `resize()` expects `(width, height)`; (2) `convert('L')` stands for *luminance* (8-bit grayscale, 1 channel instead of 3).",
      examTakeaway: "Track both **type** (`ndarray` vs `PIL.Image`) and **channel count** (`'L'` = 1 channel, RGB = 3). Flattened length = $W \\times H \\times C$."
    }
  },
  {
    id: "s2-img-p1-q176",
    source: "P1 Q176",
    marks: 3,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "image-preprocessing",
    prompt: "Order of operations: (i) RGB -> reduce channels, (ii) different dimensions, (iii) to 1-D array, (iv) variations for generalization",
    options: [
      { key: "A", text: "resize, augment, flatten, grayscale" },
      { key: "B", text: "grayscale, flatten, resize, augment" },
      { key: "C", text: "grayscale, augment, resize, flatten" },
      { key: "D", text: "grayscale, resize, flatten, augment" }
    ],
    correctAnswers: ["D"],
    needsVerification: true,
    verificationNote: "The official exam paper keys (D): `grayscale → resize → flatten → augment`, directly matching the numbered descriptions (i)→(ii)→(iii)→(iv). Note that in practical computer vision pipelines, spatial augmentations (rotate/flip/crop) are normally performed on the 2-D image *before* flattening.",
    explanation: {
      whyCorrect: "Option **(D)** maps descriptions (i)–(iv) straight in order:\n- **(i) RGB → reduce channels:** `grayscale`\n- **(ii) different dimensions:** `resize` (standardize to uniform H×W)\n- **(iii) to 1-D array:** `flatten`\n- **(iv) variations for generalization:** `augment`\n\n*(Practical note: In real CV libraries, geometric augmentations like rotation/cropping happen on 2-D images before flattening — the paper keys (D) to follow the four listed steps directly.)*",
      distractors: {
        "A": "Incorrect — Places `grayscale` last after flattening (once flattened to 1-D, spatial/channel structure is lost and you can't easily grayscale).",
        "B": "Incorrect — Places `flatten` before `resize`, which destroys 2-D spatial dimensions needed to resize images to a common height and width.",
        "C": "Incorrect — Doesn't match the listed sequence (i)→(ii)→(iii)→(iv) keyed by the paper (it puts `augment` before `resize`, though practically augmenting before flattening makes sense)."
      },
      underlyingConcept: "Classical tabular-style image preprocessing converts images into fixed-length feature vectors: reduce channels (grayscale), unify dimensions (resize), and flatten (`H × W → 1-D`). Data augmentation artificially expands training diversity (rotation, zoom, cropping, flipping) to improve generalization.",
      examTakeaway: "In this past paper, (i)→(iv) maps directly to **grayscale → resize → flatten → augment** (D). Keep the practical CV caveat in mind for real projects."
    }
  },
  {
    id: "s2-img-p4-q23",
    source: "P4 Q23",
    marks: 3,
    type: "MCQ",
    topicId: "feature-engineering",
    subtopicId: "image-preprocessing",
    prompt: "Which augmentation is performed?",
    code: "image = [[10,20,30],[40,50,60],[70,80,90]]\nprocessed = image[1:, 1:]",
    codeLang: "python",
    options: [
      { key: "A", text: "Rotation" },
      { key: "B", text: "Cropping" },
      { key: "C", text: "Magnification" },
      { key: "D", text: "Flipping" }
    ],
    correctAnswers: ["B"],
    needsVerification: false,
    explanation: {
      whyCorrect: "Slicing `image[1:, 1:]` discards row 0 (`[10, 20, 30]`) and column 0 (`[10, 40, 70]`), extracting only the bottom-right $2 \\times 2$ sub-region `[[50, 60], [80, 90]]`. Selecting a contiguous rectangular sub-region of an image is **cropping**.",
      distractors: {
        "A": "Incorrect — Rotation turns the pixel grid by an angle (e.g. `np.rot90(image)`), preserving all pixels rather than discarding a border row and column.",
        "C": "Incorrect — Magnification (zooming in and resizing back) interpolates pixel intensities to enlarge a region to the target resolution rather than simply slicing down to `2×2`.",
        "D": "Incorrect — Flipping mirrors rows or columns (`image[::-1, :]` or `image[:, ::-1]`), preserving the full `3×3` shape."
      },
      underlyingConcept: "In NumPy image arrays, basic geometric augmentations correspond directly to array operations: **cropping** = `img[r1:r2, c1:c2]`, **vertical flip** = `img[::-1, :]`, **horizontal flip** = `img[:, ::-1]`, **90° rotation** = `np.rot90(img)`.",
      examTakeaway: "A positive slice `img[start:end, start:end]` always shrinks the array by cutting borders — that is **cropping**."
    }
  },

  /* =========================================================
     2.5 PCA and polynomial features (2 Q)
     ========================================================= */
  {
    id: "s2-pca-p4-q18",
    source: "P4 Q18",
    marks: 3,
    type: "MSQ",
    topicId: "feature-engineering",
    subtopicId: "pca-polynomial",
    prompt: "PCA(n_components=0.95) on standardized wine data. Which are correct?",
    options: [
      { key: "A", text: "X_pca.shape[1] equals original number of features" },
      { key: "B", text: "Sum of explained_variance_ratio_ is at least 0.95" },
      { key: "C", text: "len(explained_variance_ratio_) == X_pca.shape[1]" },
      { key: "D", text: "Components correspond to original features with highest variance" }
    ],
    correctAnswers: ["B", "C"],
    needsVerification: false,
    explanation: {
      whyCorrect: "- **(B) Correct:** Passing a float `0 < n_components < 1` tells `PCA` to retain the **minimum number of principal components** whose cumulative `explained_variance_ratio_` is **$\\ge 0.95$** (95%).\n- **(C) Correct:** `explained_variance_ratio_` stores one ratio per retained principal component, so its length always equals the number of output columns `X_pca.shape[1]`.",
      distractors: {
        "A": "Incorrect — Dimensionality reduction with `n_components=0.95` typically keeps *fewer* components than the original feature count (e.g., on the 13-feature wine dataset, only 10 components reach ≥ 95% variance).",
        "D": "Incorrect — A very common misconception! PCA is **feature extraction**, not feature selection. Each principal component is an orthogonal **linear combination** of *all* original features, not an individual original column."
      },
      underlyingConcept: "PCA finds orthogonal eigenvectors of the covariance matrix ordered by descending eigenvalues. Standardizing features first ensures every feature contributes on an equal variance scale (otherwise a large-unit feature dominates PC1). Setting `n_components=0.95` is a principled way to balance compression and information retention.",
      examTakeaway: "Float `n_components=p` keeps the *fewest* components with cumulative variance $\\ge p$, and PCs are **linear combinations**, never original features."
    }
  },
  {
    id: "s2-pca-p3-q27",
    source: "P3 Q27",
    marks: 2,
    type: "NAT",
    topicId: "feature-engineering",
    subtopicId: "pca-polynomial",
    prompt: "Number of features in X_transformed? (iris, shape (150,4))",
    code: "PolynomialFeatures(degree=3, interaction_only=False, include_bias=False)\nFeatureUnion([('poly',...),('pca',PCA(n_components=2))]) -> MinMaxScaler",
    codeLang: "text",
    correctValue: 36,
    tolerance: 0.01,
    answerDisplay: "36",
    unitHint: "Enter the integer number of columns in X_transformed.",
    needsVerification: false,
    explanation: {
      whyCorrect: "Count the columns produced by each parallel branch of `FeatureUnion`, then pass through `MinMaxScaler`:\n1. **`PolynomialFeatures(degree=3, interaction_only=False, include_bias=False)`** on $n = 4$ features:\n   - Total monomials of degree $\\le 3$ (including bias term `1`): $$\\binom{n + d}{d} = \\binom{4 + 3}{3} = \\binom{7}{3} = \\frac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1} = 35$$\n   - Subtract `1` because `include_bias=False` → **34** features.\n   *(Check manually: 4 linear + $\\binom{4+2-1}{2}=10$ quadratic + $\\binom{4+3-1}{3}=20$ cubic = $4+10+20=34$.)*\n2. **`PCA(n_components=2)`** → **2** features.\n3. **`FeatureUnion`** horizontally concatenates both branches: $34 + 2 = \\mathbf{36}$ features.\n4. **`MinMaxScaler`** rescales columns without changing the feature count → **36**.",
      commonTraps: [
        "Forgetting to subtract `1` for `include_bias=False` (getting `35 + 2 = 37`).",
        "Using `interaction_only=True` formula (forgetting $x_i^2, x_i^3, x_i^2 x_j$ terms) — here `interaction_only=False` keeps all powers!",
        "Thinking `PCA` replaces the original columns instead of running in parallel: `FeatureUnion` **concatenates** both outputs side by side."
      ],
      underlyingConcept: "By stars-and-bars combinatorics, the number of distinct monomials of total degree $\\le d$ in $n$ variables is $\\binom{n + d}{d}$. `FeatureUnion` applies every transformer independently to the same input `X` and stacks the outputs horizontally (`np.hstack`), increasing total feature count.",
      examTakeaway: "`PolynomialFeatures` count = $\\binom{n+d}{d}$ (minus `1` if `include_bias=False`). `FeatureUnion` **adds** column counts; scalers preserve column counts."
    }
  }
]);
