import re
import unicodedata

from .phrases import CRISIS_PHRASES, EVERYDAY_WORDS, POSITIVE_PHRASES, QUESTION_OPENERS

CRISIS = "CRISIS"
NEUTRAL = "NEUTRAL"

APOSTROPHES = re.compile(r"['`\u00b4\u2018\u2019\u02bc\uff07]")
INVISIBLE = re.compile(r"[\u00ad\u200b-\u200f\u2060\ufeff]")
SEPARATORS = re.compile(r"[\W_]+")
RECENT_PAST = re.compile(
    r"\b(?:day|today|morning|afternoon|evening|night|weekend|trip|party|movie|match|game|class|"
    r"food|breakfast|lunch|dinner)\s+was\b"
)
POLITE_QUESTION = re.compile(r"\b(?:how|what) about you\b|\bhow are you(?: doing)?\b")


def normalize(text):
    text = INVISIBLE.sub("", APOSTROPHES.sub("", text))
    text = unicodedata.normalize("NFKC", text).lower()
    return SEPARATORS.sub(" ", text).strip()


def compile_phrases(phrases):
    ordered = sorted({normalize(phrase) for phrase in phrases}, key=len, reverse=True)
    return re.compile(rf"\b(?:{'|'.join(map(re.escape, ordered))})\b")


CRISIS_PATTERN = compile_phrases(CRISIS_PHRASES)
POSITIVE_PATTERN = compile_phrases(POSITIVE_PHRASES)


def is_crisis(message):
    return bool(CRISIS_PATTERN.search(message))


def is_plain_positive(message):
    message = POLITE_QUESTION.sub(" ", message).strip()
    words = message.split()

    if not words or words[0] in QUESTION_OPENERS:
        return False

    message = RECENT_PAST.sub(" ", message)
    rest, matches = POSITIVE_PATTERN.subn(" ", message)
    return matches > 0 and all(word in EVERYDAY_WORDS for word in rest.split())


def screen_message(text):
    message = normalize(text)

    if is_crisis(message):
        return CRISIS

    if is_plain_positive(message):
        return NEUTRAL

    return None
