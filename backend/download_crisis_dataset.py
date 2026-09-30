from pathlib import Path

import pandas as pd
from huggingface_hub import hf_hub_download


BASE_DIR = Path(__file__).resolve().parent

DATASET_DIR = BASE_DIR / "datasets"

SOURCE_FILE = "mental_heath_unbanlanced.csv"

REPO_ID = (
    "ourafla/"
    "Mental-Health_Text-Classification_Dataset"
)


DATASET_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


print("=" * 70)
print("Downloading larger mental-health dataset")
print("=" * 70)

downloaded_path = hf_hub_download(
    repo_id=REPO_ID,
    filename=SOURCE_FILE,
    repo_type="dataset",
)

print("\nDownloaded source file:")
print(downloaded_path)


print("\nLoading dataset...")

df = pd.read_csv(
    downloaded_path
)

print(
    f"Total source rows: {len(df)}"
)

print(
    "\nAvailable columns:"
)

print(
    list(df.columns)
)


if "text" not in df.columns:
    raise ValueError(
        "Expected a 'text' column."
    )

if "status" not in df.columns:
    raise ValueError(
        "Expected a 'status' column."
    )


# ==========================================
# CLEAN
# ==========================================

df = df[
    ["text", "status"]
].dropna()

df["text"] = (
    df["text"]
    .astype(str)
    .str.strip()
)

df["status"] = (
    df["status"]
    .astype(str)
    .str.strip()
)


df = df[
    df["text"].str.len() > 2
]


# ==========================================
# CONVERT TO BINARY CRISIS LABEL
# ==========================================

df["label"] = (
    df["status"]
    .str.lower()
    .eq("suicidal")
    .astype(int)
)


# ==========================================
# KEEP ONLY NEEDED COLUMNS
# ==========================================

result = df[
    ["text", "label"]
].copy()


# ==========================================
# REMOVE DUPLICATES
# ==========================================

before = len(result)

result = result.drop_duplicates(
    subset=["text"]
)

after = len(result)

print(
    f"\nRemoved duplicate texts: "
    f"{before - after}"
)


# ==========================================
# SHOW DISTRIBUTION
# ==========================================

print("\nBinary class distribution:")

print(
    result["label"]
    .value_counts()
    .sort_index()
)


# ==========================================
# SAVE
# ==========================================

output_path = (
    DATASET_DIR
    / "crisis_text_large.csv"
)

result.to_csv(
    output_path,
    index=False,
)

print("\n")
print("=" * 70)
print("DATASET SAVED")
print("=" * 70)

print(
    f"Path: {output_path}"
)

print(
    f"Rows: {len(result)}"
)