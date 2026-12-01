import hashlib
import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("check_package", Path(__file__).resolve().parents[1] / "scripts/check_package.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ProvenanceTests(unittest.TestCase):
    def test_exact_copy_passes_but_changed_or_missing_content_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / "source.js"
            data = b"const fps = 30;\n"
            source.write_bytes(data)
            manifest = {"files": [{"path": "source.js", "bytes": len(data),
                                   "sha256": hashlib.sha256(data).hexdigest()}]}
            self.assertEqual(module.verify_provenance(root, manifest), 1)
            source.write_bytes(b"const fps = 60;\n")
            with self.assertRaises(ValueError):
                module.verify_provenance(root, manifest)
            source.unlink()
            with self.assertRaises(OSError):
                module.verify_provenance(root, manifest)

    def test_escaping_path_is_rejected_before_read(self):
        with self.assertRaises(ValueError):
            module.verify_provenance(Path("/unused"), {"files": [{"path": "../outside"}]})


if __name__ == "__main__":
    unittest.main()
