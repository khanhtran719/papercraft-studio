"""Decoded frame order oracle: valid endpoints alone cannot detect rearrangement."""
import unittest
from review_media import check_order


class EncodedOrderTests(unittest.TestCase):
    def test_equal_count_reordered_frames_rejected(self):
        with self.assertRaises(ValueError):
            check_order(['shotA-first', 'shotA-last', 'shotB-first'],
                        ['shotA-first', 'shotB-first', 'shotA-last'], 3)

    def test_equal_count_substituted_frame_rejected(self):
        with self.assertRaises(ValueError):
            check_order(['a', 'b', 'c'], ['a', 'b', 'b'], 3)

    def test_truncated_expected_and_actual_rejected(self):
        with self.assertRaises(ValueError):
            check_order(['a', 'b'], ['a', 'b'], 3)

    def test_whole_order_preserved(self):
        check_order(['a', 'b', 'c'], ['a', 'b', 'c'], 3)


if __name__ == '__main__':
    unittest.main(verbosity=2)
