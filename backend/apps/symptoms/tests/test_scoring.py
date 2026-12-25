from django.test import SimpleTestCase

from apps.symptoms.tests_data import TESTS
from apps.symptoms.services.triage import SCALES
from apps.symptoms.services import build_answers, score_test


def answers(*choices):
    return {f"q{index}": choice for index, choice in enumerate(choices)}


def same_answer(key, choice):
    return answers(*[choice] * len(TESTS[key]["questions"]))


class ScoringTests(SimpleTestCase):
    def test_every_model_label_has_a_questionnaire(self):
        self.assertLessEqual(set(SCALES), set(TESTS))

    def test_questionnaire_lengths(self):
        expected = {
            "PHQ-9": 9,
            "GAD-7": 7,
            "PSS": 10,
            "ISI": 7,
            "PCL-5": 20,
            "OCI-R": 18,
            "ASRS": 18,
            "MDQ": 15,
            "SDS": 20,
            "BAI": 21,
        }
        self.assertEqual({key: len(test["questions"]) for key, test in TESTS.items()}, expected)
        for key, test in TESTS.items():
            self.assertEqual(len(test["explanation"]), len(test["questions"]), key)

    def test_every_uniform_answer_has_a_severity(self):
        for key, test in TESTS.items():
            for choice in range(len(test["options"])):
                with self.subTest(test=key, choice=choice):
                    self.assertNotEqual(score_test(test, same_answer(key, choice))[1], "Unknown")

    def test_summed_scales(self):
        maximums = {"PHQ-9": 27, "GAD-7": 21, "ISI": 28, "PCL-5": 80, "OCI-R": 72, "BAI": 63}
        for key, maximum in maximums.items():
            last = len(TESTS[key]["options"]) - 1
            with self.subTest(test=key):
                self.assertEqual(score_test(TESTS[key], same_answer(key, 0))[0], 0)
                self.assertEqual(score_test(TESTS[key], same_answer(key, last))[0], maximum)

    def test_phq9_zero_is_minimal(self):
        score, level = score_test(TESTS["PHQ-9"], same_answer("PHQ-9", 0))
        self.assertEqual(score, 0)
        self.assertTrue(level.startswith("Minimal"))

    def test_pss_reverses_positive_items(self):
        test = TESTS["PSS"]
        self.assertEqual(score_test(test, same_answer("PSS", 0))[0], 16)
        self.assertEqual(score_test(test, answers(0, 0, 0, 4, 4, 0, 4, 4, 0, 0))[0], 0)
        self.assertEqual(score_test(test, answers(4, 4, 4, 0, 0, 4, 0, 0, 4, 4))[0], 40)

    def test_asrs_counts_part_a_only(self):
        test = TESTS["ASRS"]
        part_b = [4] * 12
        score, level = score_test(test, answers(2, 2, 2, 2, 2, 2, *part_b))
        self.assertEqual(score, 3)
        self.assertTrue(level.startswith("Screen negative"))

        score, level = score_test(test, answers(2, 2, 2, 3, 0, 0, *part_b))
        self.assertEqual(score, 4)
        self.assertTrue(level.startswith("Positive screen"))

    def test_mdq_needs_all_three_parts(self):
        test = TESTS["MDQ"]
        score, level = score_test(test, answers(*[1] * 7, *[0] * 6, 1, 1))
        self.assertEqual(score, 7)
        self.assertTrue(level.startswith("Positive screen"))

        for part_b, part_c in ((0, 1), (1, 0), (0, 0)):
            score, level = score_test(test, answers(*[1] * 13, part_b, part_c))
            self.assertEqual(score, 13)
            self.assertFalse(level.startswith("Positive screen"))

    def test_sds_uses_the_index(self):
        reverse = TESTS["SDS"]["reverse_scored"]
        worst = answers(*[0 if index in reverse else 3 for index in range(20)])
        best = answers(*[3 if index in reverse else 0 for index in range(20)])
        self.assertEqual(score_test(TESTS["SDS"], worst)[0], 100)
        self.assertEqual(score_test(TESTS["SDS"], best)[0], 25)

    def test_invalid_answers_are_ignored(self):
        data = {"q0": -1, "q1": 99, "q2": "x", "q3": None, "q4": "3", "other": 3}
        self.assertEqual(score_test(TESTS["PHQ-9"], data)[0], 3)
        selected = [item["selected"] for item in build_answers(TESTS["PHQ-9"], data)]
        self.assertEqual(selected[:5], [None, None, None, None, "Nearly every day"])
