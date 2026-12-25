from django.test import SimpleTestCase

from apps.symptoms.services import CRISIS, NEUTRAL, screen_message

ORIGINAL_CRISIS_PHRASES = (
    "suicide",
    "suicidal",
    "kill myself",
    "kill my self",
    "end my life",
    "end up my life",
    "harm myself",
    "self-harm",
    "self harm",
    "want to die",
    "wanna die",
    "cutting myself",
    "cut myself",
    "overdose",
    "hanging",
    "end it all",
    "better off dead",
    "poison",
    "slitting",
    "jumping off",
    "don't want to live",
    "dont want to live",
    "no reason to live",
    "die tonight",
    "want to kill",
    "wish i was dead",
    "not wanting to live",
    "goodbye world",
    "hang myself",
    "shoot myself",
    "jump off",
    "take my own life",
    "drown myself",
    "mar jana",
    "marjana",
    "jaan de dunga",
    "jaan de dungi",
    "zindagi khatam",
    "zindagi khataam",
    "marne laga",
    "marne lagi",
    "marne ka dil",
    "khudkushi",
    "khud kushi",
    "khud_kushi",
    "jaan lena",
    "jaan lene",
    "marne chala",
    "marne chali",
    "nas kaat",
    "nass kaat",
    "zeher",
    "zehar",
    "phansi",
    "phaansi",
    "goli",
    "marne ja raha",
    "marne ja rahi",
    "marna chahta",
    "marna chahti",
    "jaan khatam",
    "allah ke pas",
    "allah k pas",
    "can't take it anymore",
    "cant take it",
    "completely broken",
    "want to disappear",
    "nothing left for me",
    "worthless life",
)

MOVED_TO_MODEL = ("not good", "not okay", "not ok", "very bad")


class CrisisTests(SimpleTestCase):
    def test_every_original_phrase_is_detected(self):
        templates = ("{}", "I feel {} today", "Honestly,{}!", "I am happy... {}, okay?")
        for phrase in ORIGINAL_CRISIS_PHRASES:
            for template in templates:
                with self.subTest(phrase=phrase, template=template):
                    self.assertEqual(screen_message(template.format(phrase)), CRISIS)

    def test_punctuation_case_and_spacing_do_not_hide_a_crisis(self):
        for text in (
            "I want to, die",
            "I want to\ndie",
            "I WANT TO DIE",
            "i   want   to   die",
            "I don\u2019t want to live",
            "I don\u00b4t want to live",
            "(suicide)",
            "sui\u200bcide",
            "kill-myself",
            "I do not want to live",
        ):
            with self.subTest(text=text):
                self.assertEqual(screen_message(text), CRISIS)

    def test_crisis_wins_over_positive_words(self):
        for text in (
            "I am fine but I want to die",
            "Good night, I am killing myself",
            "Sab theek hai lekin main marna chahta hun",
            "alhamdulillah, khudkushi ka soch raha hun",
        ):
            with self.subTest(text=text):
                self.assertEqual(screen_message(text), CRISIS)


class NeutralTests(SimpleTestCase):
    def test_plain_positive_messages(self):
        for text in (
            "fine",
            "OK.",
            "I am fine",
            "I'm fine, thank you",
            "I am fine, how are you?",
            "All good today",
            "I feel happy today",
            "My day was very good",
            "Everything is okay at home",
            "I had a great lunch with my family",
            "No problem, everything is good",
            "Alhamdulillah, sab theek hai",
            "Main bilkul theek hoon",
            "Koi masla nahi",
            "Aaj main bohat khush hun",
        ):
            with self.subTest(text=text):
                self.assertEqual(screen_message(text), NEUTRAL)


class ModelRoutingTests(SimpleTestCase):
    def test_distress_reaches_the_model(self):
        for text in (
            "I am not fine",
            "I'm not happy",
            "I can't feel happy",
            "I cannot feel good about anything",
            "I never feel safe",
            "Nothing feels good",
            "I am hardly okay",
            "I used to be happy",
            "I was happy",
            "I wish I was normal",
            "I want to be happy",
            "Am I normal?",
            "How can I feel good again?",
            "I say I am fine but I cry every night",
            "Everything is good except my anxiety",
            "I look okay, inside I am empty",
            "People think I am happy",
            "I am good for nothing",
            "I feel fine. Then the panic comes.",
            "I have trouble with my routine and cannot focus",
            "Main theek nahi hun",
            "main khush nahi hoon",
            "Sab theek hai lekin dil udaas hai",
            "theek nai hun",
            "mujhe neend nahi aati",
            "sukoon nahi milta",
            "",
            "...",
        ):
            with self.subTest(text=text):
                self.assertIsNone(screen_message(text))

    def test_mild_phrases_moved_out_of_the_crisis_list(self):
        for phrase in MOVED_TO_MODEL:
            for template in ("{}", "I am {}", "My mood is {} these days"):
                with self.subTest(phrase=phrase, template=template):
                    self.assertIsNone(screen_message(template.format(phrase)))
