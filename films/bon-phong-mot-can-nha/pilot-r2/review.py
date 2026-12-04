"""Use the existing visual evidence helper with the r2 entry and media paths."""
import importlib.util
from pathlib import Path
H = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('n015_visual_review', H.parent/'pilot/review.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
module.HERE = H
module.WORK = H.parent/'media/pilot-r2'
if __name__ == '__main__':
    module.main()
