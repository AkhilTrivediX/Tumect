import subprocess
import sys
from pathlib import Path


CONFIGS = [
    Path("configs/brain_mri_v2.json"),
    Path("configs/bone_xray_v2.json"),
]


def main():
    for config in CONFIGS:
        print(f"starting={config}", flush=True)
        completed = subprocess.run([sys.executable, "train_classifier.py", "--config", str(config)], check=False)
        print(f"finished={config} returncode={completed.returncode}", flush=True)
        if completed.returncode != 0:
            raise SystemExit(completed.returncode)


if __name__ == "__main__":
    main()
