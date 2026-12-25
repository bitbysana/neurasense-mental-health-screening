gender_choices = [
    ("M", "Male"),
    ("F", "Female"),
    ("O", "Other"),
]

blood_group_choices = [
    ("A+", "A+"),
    ("A-", "A-"),
    ("B+", "B+"),
    ("B-", "B-"),
    ("AB+", "AB+"),
    ("AB-", "AB-"),
    ("O+", "O+"),
    ("O-", "O-"),
]

specialization_choices = [
    ("psychiatrist", "Psychiatrist"),
    ("psychologist", "Psychologist"),
    ("therapist", "Therapist"),
    ("counselor", "Counselor"),
]

live_session_choices = [
    ("pending", "Pending"),
    ("completed", "Completed"),
    ("reviewed", "Reviewed"),
]

status_choices = [
    ("requested", "Requested"),
    ("awaiting_payment", "Awaiting Payment"),
    ("payment_submitted", "Payment Submitted"),
    ("accepted", "Accepted by Doctor"),
    ("rejected", "Rejected"),
    ("completed", "Completed"),
    ("cancelled", "Cancelled"),
]

RELATIONSHIP_QUALITY_CHOICES = [
    (1, "Very poor"),
    (2, "Poor"),
    (3, "Average"),
    (4, "Good"),
    (5, "Very close"),
]

FAMILY_CONFLICT_CHOICES = [
    ("None", "None"),
    ("Mild", "Mild"),
    ("Moderate", "Moderate"),
    ("Severe", "Severe"),
]

PARENTS_ALIVE_CHOICES = [
    ("Both alive", "Both alive"),
    ("Father deceased", "Father deceased"),
    ("Mother deceased", "Mother deceased"),
    ("Both deceased", "Both deceased"),
]

PARENTS_RELATIONSHIP_CHOICES = [
    ("Married/Together", "Married / Together"),
    ("Divorced/Separated", "Divorced / Separated"),
    ("Never married", "Never married"),
]

SUICIDE_HISTORY_CHOICES = [
    ("No", "No"),
    ("Yes - attempt", "Yes (attempt)"),
    ("Yes - completed", "Yes (completed)"),
    ("Unknown", "Unknown"),
]

SELFHARM_HISTORY_CHOICES = [
    ("No", "No"),
    ("Yes", "Yes"),
    ("Unknown", "Unknown"),
]

STIGMA_CHOICES = [
    ("None", "None"),
    ("Some", "Some"),
    ("High", "High"),
    ("Very high", "Very High"),
]

HELP_SEEKING_CHOICES = [
    ("Supportive", "Supportive"),
    ("Neutral", "Neutral"),
    ("Discouraging", "Discouraging"),
]

INTELLECTUAL_DISABILITY_CHOICES = [
    ("No", "No"),
    ("Yes", "Yes"),
    ("Unknown", "Unknown"),
]

AUTISM_TRAITS_CHOICES = [
    ("No", "No"),
    ("Yes", "Yes"),
    ("Unknown", "Unknown"),
]

LIVING_WITH_CHOICES = [
    ("Alone", "Alone"),
    ("Parents", "Parents"),
    ("Spouse/Partner", "Spouse / Partner"),
    ("Children", "Children"),
    ("Siblings", "Siblings"),
    ("Extended family", "Extended Family"),
]

SUBSTANCE_TYPE_CHOICES = [
    ("Alcohol", "Alcohol"),
    ("Cannabis", "Cannabis"),
    ("Opioids", "Opioids / Pain meds"),
    ("Stimulants", "Stimulants"),
    ("Tobacco", "Tobacco / Nicotine"),
    ("Other drugs", "Other drugs"),
    ("None known", "None known"),
]

MEDICAL_CONDITION_CHOICES = [
    ("Epilepsy", "Epilepsy"),
    ("Alzheimer's/Dementia", "Alzheimer's / Dementia"),
    ("Thyroid disorder", "Thyroid Disorder"),
    ("Diabetes", "Diabetes"),
    ("Heart disease", "Heart Disease"),
    ("Autoimmune", "Autoimmune"),
    ("Cancer", "Cancer"),
    ("Stroke / TIA", "Stroke / TIA"),
    ("None known", "None known"),
]

ACE_CHOICES = [
    ("Physical abuse", "Physical Abuse"),
    ("Emotional abuse", "Emotional Abuse"),
    ("Neglect", "Neglect"),
    ("Domestic violence", "Domestic Violence"),
    ("Poverty", "Poverty"),
    ("Incarceration of parent", "Incarceration of parent"),
    ("None", "None"),
]

RELATIVE_CHOICES = [
    ("Father", "Father"),
    ("Mother", "Mother"),
    ("Paternal Grandfather", "Paternal Grandfather"),
    ("Paternal Grandmother", "Paternal Grandmother"),
    ("Maternal Grandfather", "Maternal Grandfather"),
    ("Maternal Grandmother", "Maternal Grandmother"),
    ("Brother (1)", "Brother (1)"),
    ("Brother (2)", "Brother (2)"),
    ("Sister (1)", "Sister (1)"),
    ("Sister (2)", "Sister (2)"),
    ("Paternal Uncle", "Paternal Uncle"),
    ("Paternal Aunt", "Paternal Aunt"),
    ("Maternal Uncle", "Maternal Uncle"),
    ("Maternal Aunt", "Maternal Aunt"),
]

TREATMENT_CHOICES = [
    ("Unknown", "Unknown"),
    ("No", "No"),
    ("Medication", "Medication"),
    ("Therapy", "Therapy"),
    ("Both", "Both"),
    ("Hospitalized", "Hospitalized"),
]

SEVERITY_CHOICES = [
    ("Mild", "Mild"),
    ("Moderate", "Moderate"),
    ("Severe", "Severe"),
    ("Unknown", "Unknown"),
]

LIVING_STATUS_CHOICES = [
    ("Yes", "Yes"),
    ("No", "No"),
    ("Unknown", "Unknown"),
]
