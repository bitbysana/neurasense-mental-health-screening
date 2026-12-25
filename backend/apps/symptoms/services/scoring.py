def parse_answers(test, data):
    answers = []
    for index in range(len(test["questions"])):
        try:
            choice = int(data.get(f"q{index}"))
        except (TypeError, ValueError):
            choice = None
        if choice is not None and not 0 <= choice < len(test["options"]):
            choice = None
        answers.append(choice)
    return answers


def option_score(test, index, choice):
    if choice is None:
        return 0

    scores = [score for _, score in test["options"]]
    if index in test.get("reverse_scored", ()):
        return min(scores) + max(scores) - scores[choice]
    return scores[choice]


def severity_for(test, score):
    for low, high, level in test["scoring"]:
        if low <= score <= high:
            return level
    return "Unknown"


def score_part_a_count(test, scores):
    thresholds = test["part_a_thresholds"]
    total = sum(score >= threshold for score, threshold in zip(scores, thresholds))
    return total, severity_for(test, total)


def score_conditional_count(test, scores):
    counted = test["counted_questions"]
    total = sum(scores[:counted])
    conditions_met = all(scores[counted:])
    is_positive = total >= test["positive_from"]
    banded = total if conditions_met or not is_positive else test["positive_from"] - 1
    return total, severity_for(test, banded)


def score_index(test, scores):
    index = int(sum(scores) * 1.25 + 0.5)
    return index, severity_for(test, index)


def score_sum(test, scores):
    total = sum(scores)
    return total, severity_for(test, total)


METHODS = {
    "sum": score_sum,
    "index": score_index,
    "part_a_count": score_part_a_count,
    "conditional_count": score_conditional_count,
}


def score_test(test, data):
    answers = parse_answers(test, data)
    scores = [option_score(test, index, choice) for index, choice in enumerate(answers)]
    return METHODS[test.get("method", "sum")](test, scores)


def build_answers(test, data):
    options = [label for label, _ in test["options"]]
    return [
        {
            "question": question,
            "options": options,
            "selected": None if choice is None else options[choice],
        }
        for question, choice in zip(test["questions"], parse_answers(test, data))
    ]
