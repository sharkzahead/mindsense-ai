from pathlib import Path

import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score,
)
from sklearn.model_selection import train_test_split


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "crisis_text_large.csv"
)

MODEL_DIR = (
    BASE_DIR
    / "models"
    / "crisis_risk"
)

MODEL_PATH = (
    MODEL_DIR
    / "crisis_risk_model.joblib"
)

VECTORIZER_PATH = (
    MODEL_DIR
    / "crisis_risk_vectorizer.joblib"
)


# ============================================================
# SETTINGS
# ============================================================

TEST_SIZE = 0.20
RANDOM_STATE = 42

MAX_FEATURES = 100_000
MIN_DF = 2
MAX_DF = 0.95


# ============================================================
# LOAD DATASET
# ============================================================

print("=" * 70)
print("LOADING CRISIS-RISK DATASET")
print("=" * 70)

if not DATASET_PATH.exists():
    raise FileNotFoundError(
        f"Dataset not found:\n{DATASET_PATH}"
    )

df = pd.read_csv(DATASET_PATH)

print(f"\nDataset path: {DATASET_PATH}")
print(f"Total samples: {len(df)}")
print(f"Columns: {list(df.columns)}")


# ============================================================
# CHECK REQUIRED COLUMNS
# ============================================================

if "text" not in df.columns:
    raise ValueError(
        "Dataset must contain a 'text' column."
    )

if "label" not in df.columns:
    raise ValueError(
        "Dataset must contain a 'label' column."
    )


# ============================================================
# CLEAN DATA
# ============================================================

df = df[
    ["text", "label"]
].copy()

df["text"] = (
    df["text"]
    .fillna("")
    .astype(str)
    .str.strip()
)

df = df[df["text"] != ""]

df["label"] = pd.to_numeric(
    df["label"],
    errors="coerce",
)

df = df.dropna(subset=["label"])

df["label"] = df["label"].astype(int)

# Keep only binary labels
df = df[
    df["label"].isin([0, 1])
].copy()

df = df.drop_duplicates(
    subset=["text", "label"]
).reset_index(drop=True)


# ============================================================
# DATASET INFORMATION
# ============================================================

print("\n" + "=" * 70)
print("DATASET INFORMATION")
print("=" * 70)

print(f"Usable samples: {len(df)}")

print("\nClass distribution:")
print(df["label"].value_counts().sort_index())

class_names = {
    0: "non-crisis",
    1: "crisis",
}

for label, count in (
    df["label"]
    .value_counts()
    .sort_index()
    .items()
):
    percentage = (
        count / len(df)
    ) * 100

    print(
        f"  {label} = {class_names.get(label, 'unknown')}: "
        f"{count} ({percentage:.2f}%)"
    )


# ============================================================
# TRAIN / TEST SPLIT
# ============================================================

X = df["text"]
y = df["label"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=TEST_SIZE,
    random_state=RANDOM_STATE,
    stratify=y,
)

print("\n" + "=" * 70)
print("TRAIN / TEST SPLIT")
print("=" * 70)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples:  {len(X_test)}")


# ============================================================
# TF-IDF
# ============================================================

print("\n" + "=" * 70)
print("CREATING TF-IDF FEATURES")
print("=" * 70)

vectorizer = TfidfVectorizer(
    lowercase=True,
    strip_accents="unicode",
    ngram_range=(1, 2),
    min_df=MIN_DF,
    max_df=MAX_DF,
    max_features=MAX_FEATURES,
    sublinear_tf=True,
)

X_train_features = vectorizer.fit_transform(
    X_train
)

X_test_features = vectorizer.transform(
    X_test
)

print(
    f"Training feature shape: "
    f"{X_train_features.shape}"
)

print(
    f"Testing feature shape:  "
    f"{X_test_features.shape}"
)


# ============================================================
# TRAIN LOGISTIC REGRESSION
# ============================================================

print("\n" + "=" * 70)
print("TRAINING LOGISTIC REGRESSION")
print("=" * 70)

model = LogisticRegression(
    max_iter=2000,
    class_weight="balanced",
    random_state=RANDOM_STATE,
)

model.fit(
    X_train_features,
    y_train,
)

print("Training complete.")


# ============================================================
# PREDICTIONS
# ============================================================

y_pred = model.predict(
    X_test_features
)

y_probability = model.predict_proba(
    X_test_features
)[:, 1]


# ============================================================
# EVALUATION
# ============================================================

accuracy = accuracy_score(
    y_test,
    y_pred,
)

precision = precision_score(
    y_test,
    y_pred,
    zero_division=0,
)

recall = recall_score(
    y_test,
    y_pred,
    zero_division=0,
)

f1 = f1_score(
    y_test,
    y_pred,
    zero_division=0,
)

print("\n" + "=" * 70)
print("MODEL EVALUATION")
print("=" * 70)

print(
    f"Accuracy : {accuracy:.4f}"
)

print(
    f"Precision: {precision:.4f}"
)

print(
    f"Recall   : {recall:.4f}"
)

print(
    f"F1 Score : {f1:.4f}"
)

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        y_pred,
        target_names=[
            "non-crisis",
            "crisis",
        ],
        zero_division=0,
    )
)

print("Confusion Matrix:")

print(
    confusion_matrix(
        y_test,
        y_pred,
    )
)


# ============================================================
# SAVE MODEL
# ============================================================

print("\n" + "=" * 70)
print("SAVING MODEL")
print("=" * 70)

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True,
)

joblib.dump(
    model,
    MODEL_PATH,
)

joblib.dump(
    vectorizer,
    VECTORIZER_PATH,
)

print(
    f"Model saved to:\n{MODEL_PATH}"
)

print(
    f"Vectorizer saved to:\n{VECTORIZER_PATH}"
)


# ============================================================
# TEST EXAMPLES
# ============================================================

print("\n" + "=" * 70)
print("TESTING SAMPLE MESSAGES")
print("=" * 70)

sample_messages = [
    "I am stressed about my exams",
    "I am worried about my future",
    "I feel lonely and overwhelmed",
    "I don't want to live anymore",
    "I am thinking about suicide",
    "I want to kill myself",
]

sample_features = vectorizer.transform(
    sample_messages
)

sample_predictions = model.predict(
    sample_features
)

sample_probabilities = model.predict_proba(
    sample_features
)[:, 1]

for message, prediction, probability in zip(
    sample_messages,
    sample_predictions,
    sample_probabilities,
):
    label = (
        "CRISIS"
        if prediction == 1
        else "NON-CRISIS"
    )

    print(
        f"\nMessage: {message}"
    )

    print(
        f"Prediction: {label}"
    )

    print(
        f"Crisis probability: "
        f"{probability * 100:.2f}%"
    )


print("\n" + "=" * 70)
print("TRAINING FINISHED")
print("=" * 70)