TESTS = {
    "GAD-7": {
        "title": "Generalised Anxiety Disorder – 7 Item Scale",
        "description": (
            "The GAD-7 is a 7-question self-report questionnaire used to screen for and "
            "measure the severity of generalised anxiety disorder (GAD). It asks about how "
            "often a person has experienced anxiety-related symptoms over the past two weeks. "
            "It is one of the most widely used tools in primary care and mental health settings "
            "worldwide. A score of 10 or more is considered a positive screen for GAD."
        ),
        "instructions": [
            "Think about how you have been feeling over the LAST 2 WEEKS.",
            "For each question, choose the answer that best describes how often you have been bothered by that problem.",
            "There are no right or wrong answers — just be as honest as possible.",
            "Choose: 0 = Not at all, 1 = Several days, 2 = More than half the days, 3 = Nearly every day.",
            "Add up all your scores at the end to get your total.",
        ],
        "references": [
            "Spitzer RL, Kroenke K, Williams JBW, Löwe B. (2006). A brief measure for assessing "
            "generalized anxiety disorder: The GAD-7. Arch Intern Med, 166(10):1092–1097.",
            "American Psychiatric Association. (2013). DSM-5: Generalised Anxiety Disorder (300.02).",
        ],
        "questions": [
            "Feeling nervous, anxious, or on edge",
            "Not being able to stop or control worrying",
            "Worrying too much about different things",
            "Trouble relaxing",
            "Being so restless that it is hard to sit still",
            "Becoming easily annoyed or irritable",
            "Feeling afraid, as if something awful might happen",
        ],
        "explanation": [
            "This asks whether you feel on edge, tense, or anxious without a clear reason. It is about that general feeling of unease or nervousness that won't go away.",
            "This asks whether your worrying feels out of your control — like your mind keeps going even when you want to stop. You try to stop thinking about something but you cannot.",
            "This is about worrying about many different areas of your life at once — your health, work, family, money — and finding it hard to stop even when there is no immediate threat.",
            "This asks whether you find it hard to wind down, switch off, or simply sit quietly without feeling tense. Even when you have free time, your body or mind remains tense.",
            "This is about physical restlessness — feeling like you need to move, fidget, or can't sit still. Your body feels on edge, as if it is always ready to react to something.",
            "This asks whether you get annoyed, snappy, or irritated more easily than usual. Small things might set you off more than they should.",
            "This is about sudden feelings of fear or dread — like something terrible is about to happen, even when there is no real danger around you.",
        ],
        "options": [
            ("Not at all", 0),
            ("Several days", 1),
            ("More than half the days", 2),
            ("Nearly every day", 3),
        ],
        "scoring": [
            (
                0,
                4,
                "Minimal anxiety — no clinical intervention needed; monitor if symptoms continue.",
            ),
            (
                5,
                9,
                "Mild anxiety — psychoeducation and self-help resources recommended; watchful waiting.",
            ),
            (
                10,
                14,
                "Moderate anxiety — consider referral for therapy (CBT); evaluate need for medication.",
            ),
            (
                15,
                21,
                "Severe anxiety — immediate clinical evaluation; combined therapy and pharmacotherapy recommended.",
            ),
        ],
    },
    "PHQ-9": {
        "title": "Patient Health Questionnaire – 9 Item (Depression Screen)",
        "description": (
            "The PHQ-9 is a 9-item self-report tool used to screen for, diagnose, monitor, and "
            "measure the severity of depression. It is based directly on the 9 DSM-5 diagnostic "
            "criteria for Major Depressive Disorder. It is one of the most validated and widely "
            "used depression screening tools in the world. A score of 10 or above indicates a "
            "positive screen for depression requiring clinical follow-up."
        ),
        "instructions": [
            "Think about how you have been feeling over the LAST 2 WEEKS, including today.",
            "For each question, choose how often you have been bothered by that problem.",
            "Choose: 0 = Not at all, 1 = Several days, 2 = More than half the days, 3 = Nearly every day.",
            "Answer every question as honestly as you can — your answers help understand how you are doing.",
            "IMPORTANT: If you score above 0 on Question 9 (thoughts of self-harm), please tell a doctor or mental health professional immediately.",
            "Add all scores together for your total out of 27.",
        ],
        "references": [
            "Kroenke K, Spitzer RL, Williams JBW. (2001). The PHQ-9: Validity of a brief depression "
            "severity measure. J Gen Intern Med, 16(9):606–613.",
            "American Psychiatric Association. (2013). DSM-5: Major Depressive Disorder (296.xx); "
            "Persistent Depressive Disorder (300.4).",
        ],
        "questions": [
            "Little interest or pleasure in doing things",
            "Feeling down, depressed, or hopeless",
            "Trouble falling or staying asleep, or sleeping too much",
            "Feeling tired or having little energy",
            "Poor appetite or overeating",
            "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
            "Trouble concentrating on things, such as reading the newspaper or watching television",
            "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
            "Thoughts that you would be better off dead, or of hurting yourself in some way",
        ],
        "explanation": [
            "This is about losing your enjoyment or motivation for things you used to love. Activities, hobbies, or time with people that once made you happy no longer feel interesting or rewarding.",
            "This is the core mood symptom of depression — feeling sad, empty, or without hope. It is a persistent low mood that stays with you most of the day, most days.",
            "Depression often disrupts sleep in two ways: either making it very hard to fall asleep or stay asleep, OR causing you to sleep much more than usual and still feel unrefreshed.",
            "A constant sense of physical and mental exhaustion, even without doing anything strenuous. Your body and mind feel drained and heavy, and even small tasks feel like a big effort.",
            "Depression can affect appetite in both directions — either you have no desire to eat and food has lost its appeal, or you find yourself eating much more than usual, often as a way to cope.",
            "Feelings of worthlessness, shame, or excessive guilt. You may feel like you are a burden to others, that you have failed in life, or that everything is your fault.",
            "Difficulty focusing your thoughts, remembering things, or making decisions. Even watching TV or reading a simple article feels hard because your mind drifts or feels foggy.",
            "Feeling mentally or physically slowed down — moving, thinking, or speaking more slowly than usual — or the opposite, being internally agitated, unable to sit still, and constantly fidgeting.",
            "This is the most serious item. It asks whether you have had thoughts about death, dying, or harming yourself. Any score above zero here requires immediate professional attention.",
        ],
        "options": [
            ("Not at all", 0),
            ("Several days", 1),
            ("More than half the days", 2),
            ("Nearly every day", 3),
        ],
        "scoring": [
            (0, 4, "Minimal depression — monitor; may not yet require treatment."),
            (
                5,
                9,
                "Mild depression — watchful waiting; supportive counselling and lifestyle changes recommended.",
            ),
            (
                10,
                14,
                "Moderate depression — treatment plan warranted; therapy and/or antidepressants.",
            ),
            (
                15,
                19,
                "Moderately severe depression — active treatment with pharmacotherapy and psychotherapy.",
            ),
            (
                20,
                27,
                "Severe depression — immediate psychiatric evaluation; high-risk assessment mandatory.",
            ),
        ],
    },
    "ISI": {
        "title": "Insomnia Severity Index",
        "description": (
            "The ISI is a 7-item self-report questionnaire that assesses the nature, severity, and "
            "impact of insomnia. It evaluates difficulty falling asleep, staying asleep, waking too "
            "early, satisfaction with sleep, how noticeable the problem is to others, worry about "
            "sleep, and daytime interference. It is widely used in clinical trials and practice to "
            "detect insomnia and track treatment response. Each item is rated from 0 to 4."
        ),
        "instructions": [
            "Think about your sleep over the LAST 2 WEEKS.",
            "For each question, choose the number that best describes your experience.",
            "Questions 1–3 use: 0 = None, 1 = Mild, 2 = Moderate, 3 = Severe, 4 = Very Severe.",
            "Question 4 (satisfaction) uses: 0 = Very satisfied, 4 = Very dissatisfied.",
            "Questions 5–7 use: 0 = Not at all, 4 = Very much.",
            "Add all 7 scores together. Maximum score is 28.",
        ],
        "references": [
            "Morin CM, Belleville G, Bélanger L, Ivers H. (2011). The Insomnia Severity Index: "
            "psychometric indicators to detect insomnia cases and evaluate treatment response. "
            "Sleep, 34(5):601–608.",
            "American Psychiatric Association. (2013). DSM-5: Insomnia Disorder (780.52 / G47.00).",
        ],
        "questions": [
            "Difficulty FALLING asleep",
            "Difficulty STAYING asleep",
            "Problems waking up TOO EARLY",
            "How SATISFIED or dissatisfied are you with your current sleep pattern?",
            "How NOTICEABLE to others do you think your sleep problem is in terms of impairing your quality of life?",
            "How WORRIED or distressed are you about your current sleep problem?",
            "To what extent do you consider your sleep problem to INTERFERE with your daily functioning (e.g. daytime fatigue, ability to function at work, concentration, memory, mood)?",
        ],
        "explanation": [
            "This asks how hard it is to fall asleep when you go to bed. Do you lie awake for a long time before sleep comes? This is called 'sleep-onset insomnia' and is one of the most common types.",
            "This is about waking up in the middle of the night and finding it difficult to go back to sleep. You may wake once or several times and lie awake for a while each time.",
            "This is about waking up much earlier than you planned or need to, and not being able to go back to sleep. You may wake up at 4 or 5 AM even though you want to sleep until 7 AM.",
            "Overall, how happy or unhappy are you with the quality and quantity of your sleep? This captures your general satisfaction — whether you feel your sleep is restoring you or not.",
            "Do others notice that your sleep problems are affecting how you look, behave, or perform? This could include looking tired, being irritable, or performing poorly at work or social activities.",
            "How much does your sleep problem make you anxious or stressed? Some people sleep badly but are not too worried about it; others become very distressed and preoccupied with their insomnia.",
            "How much is poor sleep affecting your daily life? This includes feeling too tired to concentrate, struggling at work or school, forgetting things, or feeling moody or emotionally unstable during the day.",
        ],
        "options": [
            ("None / Not at all / Very satisfied", 0),
            ("Mild / A little", 1),
            ("Moderate / Somewhat", 2),
            ("Severe / Much", 3),
            ("Very severe / Very much / Very dissatisfied", 4),
        ],
        "scoring": [
            (0, 7, "No clinically significant insomnia — sleep hygiene education if needed."),
            (8, 14, "Sub-threshold insomnia — self-help CBT-I materials; monitor closely."),
            (15, 21, "Moderate clinical insomnia — CBT for Insomnia (CBT-I) strongly recommended."),
            (
                22,
                28,
                "Severe clinical insomnia — urgent clinical evaluation; CBT-I plus possible pharmacotherapy.",
            ),
        ],
    },
    "PCL-5": {
        "title": "PTSD Checklist for DSM-5",
        "description": (
            "The PCL-5 is a 20-item self-report measure that assesses the 20 DSM-5 symptoms of "
            "Post-Traumatic Stress Disorder (PTSD). It covers the four DSM-5 symptom clusters: "
            "intrusion (re-experiencing), avoidance, negative changes in thoughts and mood, and "
            "changes in arousal and reactivity. It is used to screen for PTSD, make a provisional "
            "diagnosis, and monitor symptom change over time. A score of 33 or higher suggests "
            "probable PTSD. Each item is rated 0–4."
        ),
        "instructions": [
            "Think about a stressful or traumatic experience that still bothers you.",
            "For each problem below, indicate how much you have been bothered by it in the PAST MONTH.",
            "Choose: 0 = Not at all, 1 = A little bit, 2 = Moderately, 3 = Quite a bit, 4 = Extremely.",
            "Answer every item — even if you think it doesn't apply much, still choose the closest number.",
            "Add all 20 scores together. Maximum total is 80.",
            "This tool covers four clusters: re-experiencing (1–5), avoidance (6–7), mood/cognition (8–14), and arousal (15–20).",
        ],
        "references": [
            "Weathers FW, Litz BT, Keane TM, Palmieri PA, Marx BP, Schnurr PP. (2013). "
            "The PTSD Checklist for DSM-5 (PCL-5). National Center for PTSD. www.ptsd.va.gov.",
            "American Psychiatric Association. (2013). DSM-5: Post-Traumatic Stress Disorder (309.81 / F43.10).",
        ],
        "questions": [
            "Repeated, disturbing, and unwanted memories of the stressful experience",
            "Repeated, disturbing dreams of the stressful experience",
            "Suddenly feeling or acting as if the stressful experience were actually happening again (as if you were actually back there reliving it)",
            "Feeling very upset when something reminded you of the stressful experience",
            "Having strong physical reactions when something reminded you of the stressful experience (e.g. heart pounding, trouble breathing, sweating)",
            "Avoiding memories, thoughts, or feelings related to the stressful experience",
            "Avoiding external reminders of the stressful experience (e.g. people, places, conversations, activities, objects, or situations)",
            "Trouble remembering important parts of the stressful experience",
            "Having strong negative beliefs about yourself, other people, or the world (e.g. 'I am bad', 'The world is completely dangerous', 'No one can be trusted')",
            "Blaming yourself or someone else for the stressful experience or what happened after it",
            "Having strong negative feelings such as fear, horror, anger, guilt, or shame",
            "Loss of interest in activities that you used to enjoy",
            "Feeling distant or cut off from other people",
            "Trouble experiencing positive feelings (e.g. being unable to feel happiness or love for people close to you)",
            "Irritable behaviour, angry outbursts, or acting aggressively",
            "Taking too many risks or doing things that could cause you harm",
            "Being 'super-alert', watchful, or on guard even when there is no real threat",
            "Feeling jumpy or easily startled by sounds or movements",
            "Having difficulty concentrating",
            "Trouble falling or staying asleep",
        ],
        "explanation": [
            "Unwanted memories or mental images of the traumatic event that pop into your mind without warning. You didn't choose to think about it — the memory just appears, often vividly.",
            "Nightmares or disturbing dreams about the traumatic event, or dreams with themes of threat and danger. You may wake up frightened, sweating, or unable to go back to sleep.",
            "A 'flashback' — a moment where you lose touch with the present and feel like you are back in the traumatic event, reliving it as if it is happening right now. Can last seconds or longer.",
            "When something triggers a reminder of the trauma — a smell, a sound, a date, a location — you experience intense emotional distress, far more than the situation seems to warrant.",
            "Physical symptoms triggered by reminders: racing heart, shortness of breath, sweating, shaking, or nausea. Your body reacts as if it is in danger again, even when you are safe.",
            "Deliberately trying to push away thoughts, feelings, or memories connected to the trauma — keeping yourself busy, distracting yourself, or shutting down emotionally to avoid re-experiencing.",
            "Avoiding people, places, activities, or objects that remind you of the trauma — for example, not driving after an accident, or avoiding crowds after an assault.",
            "Gaps in memory specifically about the traumatic event — you cannot remember parts of what happened. This is different from general forgetfulness and is caused by the trauma itself.",
            "The trauma has changed how you see yourself or the world. You may feel permanently broken, believe no one is safe to trust, or feel the world is entirely dangerous with no way to be safe.",
            "You feel responsible for the traumatic event or its aftermath, even when it was not your fault. Or you feel intense, sometimes irrational, anger toward whoever caused it.",
            "Ongoing and intense emotional states including fear, horror, guilt, shame, or anger that began or worsened after the traumatic experience and persist long after the event.",
            "Things you used to enjoy — hobbies, socialising, activities — no longer feel interesting or rewarding. You may feel emotionally flat or detached from life.",
            "Feeling emotionally numb, disconnected, or estranged from people around you — even those you love. You are present physically but feel far away emotionally.",
            "An emotional numbness that blocks positive feelings. You want to feel happy or loving but cannot. Joy, love, excitement — these emotions feel out of reach or muted.",
            "Feeling angry or irritable more easily than before, sometimes leading to outbursts that feel out of proportion. You may become aggressive with little provocation.",
            "Engaging in behaviours that put yourself at risk — reckless driving, unsafe sex, drug or alcohol use, self-harm — as if danger no longer matters or you don't value your own safety.",
            "Constantly scanning your environment for threats, being unable to relax or feel safe, always anticipating that something bad is about to happen. Also called hypervigilance.",
            "Being easily startled by sudden sounds or movements — jumping at a car backfiring, a door slamming, someone approaching from behind. Your nervous system is in a state of high alert.",
            "Struggling to keep your mind focused on tasks, conversations, or activities. Your thoughts drift to the trauma or you simply cannot concentrate, affecting work and daily life.",
            "Difficulty falling asleep because your mind is racing with thoughts about the trauma, or waking during the night due to nightmares or a sense of threat. Sleep feels unsafe.",
        ],
        "options": [
            ("Not at all", 0),
            ("A little bit", 1),
            ("Moderately", 2),
            ("Quite a bit", 3),
            ("Extremely", 4),
        ],
        "scoring": [
            (
                0,
                32,
                "Below clinical threshold — sub-threshold PTSD or adjustment issues; monitor and provide support.",
            ),
            (
                33,
                49,
                "Probable PTSD (moderate) — clinical assessment warranted; trauma-focused therapy (TF-CBT or EMDR) recommended.",
            ),
            (
                50,
                80,
                "Probable PTSD (severe) — urgent psychiatric evaluation; evidence-based PTSD treatment required immediately.",
            ),
        ],
    },
    "MDQ": {
        "title": "Mood Disorder Questionnaire (Bipolar Spectrum Screening)",
        "method": "conditional_count",
        "counted_questions": 13,
        "positive_from": 7,
        "description": (
            "The MDQ is a validated self-report screening tool for bipolar spectrum disorders, "
            "including Bipolar I, Bipolar II, and cyclothymia. It contains three parts: Part A "
            "lists 13 symptoms of manic or hypomanic episodes; Part B asks whether several of "
            "these symptoms occurred during the same period; Part C asks about the level of "
            "functional impairment caused. A positive screen requires: 7+ YES answers in Part A, "
            "AND Part B = YES, AND Part C = moderate or serious problem."
        ),
        "instructions": [
            "Part A: Read each question and answer YES or NO based on whether you have EVER experienced this — not just recently.",
            "Part B: If you answered YES to more than one item in Part A, did several of these happen DURING THE SAME PERIOD of time?",
            "Part C: Rate how much of a problem these experiences caused you in your life.",
            "A positive screen requires: 7 or more YES answers in Part A, AND YES to Part B, AND a Moderate or Serious problem in Part C.",
            "This is a SCREENING tool only. A positive result does not diagnose bipolar disorder — a clinical interview is required.",
        ],
        "references": [
            "Hirschfeld RMA, Williams JBW, Spitzer RL, et al. (2000). Development and validation of "
            "a screening instrument for bipolar spectrum disorder: The Mood Disorder Questionnaire. "
            "Am J Psychiatry, 157(11):1873–1875.",
            "American Psychiatric Association. (2013). DSM-5: Bipolar I Disorder (296.xx); "
            "Bipolar II Disorder (296.89); Cyclothymic Disorder (301.13).",
        ],
        "questions": [
            "Has there ever been a period of time when you were not your usual self and you felt so good or so hyper that other people thought you were not your normal self, or you were so hyper that you got into trouble?",
            "Has there ever been a period of time when you were not your usual self and you were so irritable that you shouted at people or started fights or arguments?",
            "Has there ever been a period of time when you were not your usual self and you felt much more self-confident than usual?",
            "Has there ever been a period of time when you were not your usual self and you got much less sleep than usual and found you didn't really miss it?",
            "Has there ever been a period of time when you were not your usual self and you were much more talkative or spoke much faster than usual?",
            "Has there ever been a period of time when you were not your usual self and thoughts raced through your head or you couldn't slow your mind down?",
            "Has there ever been a period of time when you were not your usual self and you were so easily distracted by things around you that you had trouble concentrating or staying on track?",
            "Has there ever been a period of time when you were not your usual self and you had much more energy than usual?",
            "Has there ever been a period of time when you were not your usual self and you were much more active or did many more things than usual?",
            "Has there ever been a period of time when you were not your usual self and you were much more social or outgoing than usual — for example, you telephoned friends in the middle of the night?",
            "Has there ever been a period of time when you were not your usual self and you were much more interested in sex than usual?",
            "Has there ever been a period of time when you were not your usual self and you did things that were unusual for you or that other people might have thought were foolish or risky?",
            "Has there ever been a period of time when you were not your usual self and spending money got you or your family into trouble?",
            "PART B: If you checked YES to more than one of the above, have several of these ever happened during the same period of time?",
            "PART C: How much of a problem did any of these cause you — like being unable to work, family trouble, money problems, legal troubles, getting into fights?",
        ],
        "explanation": [
            "This describes a period of euphoria or extreme hyperactivity — feeling on top of the world, invincible, or so energetic and elevated that other people noticed something was clearly 'off' about you.",
            "A period of unusually intense irritability or agitation — not just being in a bad mood, but a level of anger that led to shouting, starting arguments, or picking fights with others.",
            "Feeling excessively confident, superior, or like you had special powers or abilities — far beyond your normal confidence. You may have made big plans or decisions during this time.",
            "Going days with very little sleep — perhaps 2–3 hours — but not feeling tired or needing more. This is one of the most distinctive signs of a manic or hypomanic episode.",
            "Talking unusually fast, being unable to stop talking, or jumping from one topic to the next so quickly that people had trouble following you or asked you to slow down.",
            "Your thoughts were moving so fast you could barely keep up. Ideas coming one after another, your mind jumping between topics, making it difficult to focus or complete a thought.",
            "Being unable to focus because everything around you kept pulling your attention — sights, sounds, conversations — far more distracting than usual, interfering with what you were trying to do.",
            "A noticeable surge in physical and mental energy — you felt powered up, driven, like you could do anything. This is beyond just feeling good after a good night's sleep.",
            "You were unusually busy, taking on many projects at once, making plans, cleaning, organising, or working at a pace that was clearly more than your normal output.",
            "Being unusually friendly, outgoing, or socially impulsive — reaching out to people at odd hours, talking to strangers, socialising excessively in a way that was out of character.",
            "A period of significantly increased interest in sex or sexual thoughts — seeking more sexual activity than usual, or thinking about it far more than normal.",
            "Making decisions that were impulsive, risky, or out of character — quitting a job suddenly, spending a lot of money, making big life changes, taking physical risks, or making poor judgements.",
            "Spending much more money than you could afford, making impulsive purchases, or making financial decisions that caused problems for yourself or your family.",
            "PART B: This asks whether multiple symptoms from Part A occurred together during the same episode — at the same time, not spread over years. This cluster is key to identifying mania/hypomania.",
            "PART C: Rate the overall impact of these experiences on your life: 0 = No problem, 1 = Minor, 2 = Moderate, 3 = Serious problem (e.g., job loss, relationship breakdown, legal issues).",
        ],
        "options": [
            ("No", 0),
            ("Yes", 1),
        ],
        "options_part_c": [
            ("No problem", 0),
            ("Minor problem", 1),
            ("Moderate problem", 2),
            ("Serious problem", 3),
        ],
        "scoring": [
            (
                7,
                13,
                "Positive screen — requires 7+ YES (Part A) + YES (Part B) + Moderate/Serious (Part C). Formal psychiatric evaluation for Bipolar I or II. Do NOT start antidepressant monotherapy.",
            ),
            (
                5,
                6,
                "Probable sub-threshold bipolar — clinical evaluation recommended; rule out cyclothymia or hypomanic episodes.",
            ),
            (
                0,
                4,
                "Screen negative — bipolar spectrum disorder unlikely based on this screen; re-evaluate if symptoms change.",
            ),
        ],
    },
    "ASRS": {
        "title": "Adult ADHD Self-Report Scale – Version 1.1",
        "method": "part_a_count",
        "part_a_thresholds": (2, 2, 2, 3, 3, 3),
        "description": (
            "The ASRS v1.1 is an 18-item self-report questionnaire developed by the World Health "
            "Organization (WHO) to screen for ADHD in adults. It consists of two parts: Part A "
            "(6 items) is the primary screener with the highest sensitivity for ADHD; Part B "
            "(12 items) provides additional clinical information. Each item is rated on a frequency "
            "scale from Never to Very Often. A positive screen in Part A (4 or more items in the "
            "shaded range) suggests ADHD and warrants a full clinical evaluation."
        ),
        "instructions": [
            "Think about how you have felt and behaved over the PAST 6 MONTHS.",
            "For each question, check the box that best describes how often you have experienced that behaviour or feeling.",
            "Choose: Never, Rarely, Sometimes, Often, Very Often.",
            "PART A (Questions 1–6): These are the primary screening items. Questions 1–3 count from 'Sometimes' and questions 4–6 count from 'Often'. If 4 or more of these 6 questions count, the screen is positive.",
            "PART B (Questions 7–18): These provide additional information about symptom breadth and severity.",
            "This is a screening tool only — a positive result needs to be confirmed by a qualified clinician using a structured diagnostic interview.",
        ],
        "references": [
            "Kessler RC, Adler L, Ames M, et al. (2005). The World Health Organization Adult ADHD "
            "Self-Report Scale (ASRS): a short screening scale for use in the general population. "
            "Psychol Med, 35(2):245–256.",
            "American Psychiatric Association. (2013). DSM-5: Attention-Deficit/Hyperactivity "
            "Disorder (314.01 combined; 314.00 inattentive; 314.01 hyperactive-impulsive).",
        ],
        "questions": [
            "[PART A] How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
            "[PART A] How often do you have difficulty getting things in order when you have to do a task that requires organisation?",
            "[PART A] How often do you have problems remembering appointments or obligations?",
            "[PART A] When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
            "[PART A] How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
            "[PART A] How often do you feel overly active and compelled to do things, like you were driven by a motor?",
            "[PART B] How often do you make careless mistakes when you have to work on a boring or difficult project?",
            "[PART B] How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
            "[PART B] How often do you have difficulty concentrating on what people say to you, even when they are speaking to you directly?",
            "[PART B] How often do you misplace or have difficulty finding things at home or at work?",
            "[PART B] How often are you distracted by activity or noise around you?",
            "[PART B] How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
            "[PART B] How often do you feel restless or fidgety?",
            "[PART B] How often do you have difficulty unwinding and relaxing when you have time to yourself?",
            "[PART B] How often do you find yourself talking too much when you are in social situations?",
            "[PART B] When you are in a conversation, how often do you find yourself finishing the sentences of the people you are talking to, before they can finish them themselves?",
            "[PART B] How often do you have difficulty waiting your turn in situations when turn taking is required?",
            "[PART B] How often do you interrupt others when they are busy?",
        ],
        "explanation": [
            "This is about losing momentum at the end of a task. You do the exciting or hard parts well, but when it comes to the finishing touches — editing, proofreading, filing — you lose focus and don't complete them.",
            "Difficulty planning, sequencing, or organising steps of a task. You may know what needs to be done but struggle to figure out how to start or break it into steps, leaving things chaotic or unfinished.",
            "Forgetting appointments, deadlines, or commitments — even important ones — despite good intentions. You may need many reminders or simply forget things others rely on you to remember.",
            "Procrastinating on tasks that require sustained mental effort — putting them off until the last moment or avoiding them entirely, often because the effort needed feels overwhelming before you even begin.",
            "Feeling physically restless when required to stay still — tapping feet, shifting in your seat, fidgeting with objects. Adults often describe a feeling of internal restlessness even when they appear calm.",
            "Feeling internally driven as if you must keep moving, doing, or talking — like an engine that won't switch off. This can feel uncomfortable or exhausting to those around you and to yourself.",
            "Missing details or making small errors in work, especially when the task is tedious, repetitive, or routine — not due to lack of intelligence, but due to difficulty sustaining careful attention.",
            "Struggling to sustain attention on tasks that are repetitive, slow, or unstimulating. Your mind drifts frequently and it takes significant effort to bring it back, making such tasks very inefficient.",
            "Difficulty truly listening when others are speaking to you — your mind wanders even mid-conversation. You may miss key points and later feel like you weren't told something you clearly were.",
            "Frequently losing keys, phones, wallets, papers, tools, or other everyday items. This isn't carelessness — it is a symptom of the difficulty with working memory and attention to placement.",
            "Being pulled away from what you are doing by sights, sounds, or other stimuli around you — far more easily than most people. Background noise or movement disrupts your concentration significantly.",
            "Feeling the urge to get up and move during meetings, classes, or similar situations. In adults, this often manifests as feeling restless and uncomfortable rather than physically getting up.",
            "A constant inner sense of physical or mental restlessness — feeling like you need to be doing something, going somewhere, or moving, even when you are trying to relax.",
            "Finding it very hard to switch off at the end of the day or during downtime. Even when you want to relax, your mind stays active, racing through thoughts or unable to settle.",
            "Talking a lot in social situations — more than others, dominating conversations, or finding it hard to be quiet. You may talk before you think, or keep going after the point has been made.",
            "Jumping in and finishing what someone else is saying before they have said it, because you already think you know what is coming. This can come across as rude even when it is unintentional.",
            "Difficulty waiting in queues, waiting your turn in conversation, or tolerating delays. The wait feels unbearable, and you may act before it is your turn.",
            "Interrupting conversations, phone calls, or tasks that others are engaged in because the impulse to speak or act feels stronger than the social rule to wait.",
        ],
        "options": [
            ("Never", 0),
            ("Rarely", 1),
            ("Sometimes", 2),
            ("Often", 3),
            ("Very Often", 4),
        ],
        "scoring": [
            (
                4,
                6,
                "Positive screen (Part A: 4–6 items at or above the screening threshold) — full diagnostic evaluation required: DIVA-2.0 interview, collateral history, rule out comorbidities.",
            ),
            (
                0,
                3,
                "Screen negative (Part A: fewer than 4 items) — ADHD less likely; consider differential diagnoses such as anxiety, depression, or sleep disorders.",
            ),
        ],
    },
    "PSS": {
        "title": "Perceived Stress Scale – 10 Item",
        "reverse_scored": (3, 4, 6, 7),
        "description": (
            "The PSS-10 is the most widely used psychological instrument for measuring the "
            "perception of stress. It measures how unpredictable, uncontrollable, and overloaded "
            "respondents find their lives. It is not a diagnostic scale but a dimensional measure "
            "of how much stress a person feels they are under. Four items are positively worded "
            "and must be reverse-scored. It is related to adjustment disorders, burnout, and "
            "vulnerability to depression and anxiety."
        ),
        "instructions": [
            "Think about your feelings and thoughts during the LAST MONTH.",
            "For each question, indicate how often you felt or thought that way.",
            "Choose: 0 = Never, 1 = Almost never, 2 = Sometimes, 3 = Fairly often, 4 = Very often.",
            "IMPORTANT: Questions 4, 5, 7, and 8 are reverse-scored. For those items, flip the score: 0→4, 1→3, 2→2, 3→1, 4→0.",
            "Add all 10 scores (after reversing items 4, 5, 7, 8) to get your total. Maximum is 40.",
        ],
        "references": [
            "Cohen S, Kamarck T, Mermelstein R. (1983). A global measure of perceived stress. "
            "J Health Soc Behav, 24(4):385–396.",
            "American Psychiatric Association. (2013). DSM-5 Context: Adjustment Disorders (309.xx); "
            "Acute Stress Reaction; general wellbeing and resilience indicator.",
        ],
        "questions": [
            "In the last month, how often have you been upset because of something that happened unexpectedly?",
            "In the last month, how often have you felt that you were unable to control the important things in your life?",
            "In the last month, how often have you felt nervous and stressed?",
            "In the last month, how often have you felt confident about your ability to handle your personal problems? [REVERSE SCORED]",
            "In the last month, how often have you felt that things were going your way? [REVERSE SCORED]",
            "In the last month, how often have you found that you could not cope with all the things that you had to do?",
            "In the last month, how often have you been able to control irritations in your life? [REVERSE SCORED]",
            "In the last month, how often have you felt that you were on top of things? [REVERSE SCORED]",
            "In the last month, how often have you been angered because of things that were outside of your control?",
            "In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?",
        ],
        "explanation": [
            "This is about being blindsided by unexpected events — situations or problems you did not see coming that left you feeling stressed, thrown off, or unable to cope in the moment.",
            "A feeling that the key areas of your life — work, relationships, health, finances — are not within your ability to influence or direct. Things feel like they are happening TO you rather than being guided by you.",
            "The overall baseline feeling of being under pressure or stress. How frequently over the past month has stress been a constant companion — something you feel in your body and mind regularly?",
            "[REVERSE] This item is about self-confidence in handling your own problems. Higher confidence = lower stress. If you frequently felt capable, that suggests lower perceived stress. Score is reversed.",
            "[REVERSE] This is about whether things felt like they were going in the right direction for you. If life was flowing relatively well, that reflects lower stress. Score is reversed.",
            "Feeling overwhelmed — like your to-do list, responsibilities, or demands are more than you can manage. Not just being busy, but genuinely feeling like you cannot handle the volume of tasks.",
            "[REVERSE] Feeling able to manage frustrations and annoyances without being overwhelmed by them. Higher control = lower stress. Score is reversed.",
            "[REVERSE] Feeling organised, effective, and in control of your responsibilities — the opposite of being overwhelmed. A sense of mastery over your environment. Score is reversed.",
            "Feeling angry or frustrated about things you had no ability to change — external events, other people's actions, or circumstances completely outside your influence.",
            "A growing sense that problems are accumulating faster than you can solve them — like a pile that keeps getting higher with no way to get to the top. Feeling behind and unable to recover.",
        ],
        "options": [
            ("Never", 0),
            ("Almost never", 1),
            ("Sometimes", 2),
            ("Fairly often", 3),
            ("Very often", 4),
        ],
        "reverse_scored_items": [3, 4, 6, 7],
        "scoring": [
            (
                0,
                13,
                "Low stress — no clinical intervention required; general wellbeing tips may be beneficial.",
            ),
            (
                14,
                26,
                "Moderate stress — stress management counselling; identify and address specific stressors.",
            ),
            (
                27,
                40,
                "High perceived stress — clinical evaluation; screen for burnout, anxiety, and depression; coping interventions.",
            ),
        ],
    },
    "OCI-R": {
        "title": "Obsessive-Compulsive Inventory – Revised",
        "description": (
            "The OCI-R is an 18-item self-report questionnaire that measures the distress caused "
            "by obsessive-compulsive symptoms across 6 subscales: Washing, Obsessing, Hoarding, "
            "Ordering, Checking, and Neutralising. Each item is rated from 0 (Not at all) to 4 "
            "(Extremely). A total score of 21 or above is the recommended clinical cut-off for OCD. "
            "The subscale structure helps identify which type of OC symptoms are most prominent."
        ),
        "instructions": [
            "Think about the PAST MONTH.",
            "The following statements describe experiences many people have. Rate how much each experience has DISTRESSED or BOTHERED you.",
            "Choose: 0 = Not at all, 1 = A little, 2 = Moderately, 3 = A lot, 4 = Extremely.",
            "Answer every item honestly — there are no right or wrong answers.",
            "Subscales: Washing = items 5,11,17 | Obsessing = 6,12,18 | Hoarding = 1,7,13 | Ordering = 3,9,15 | Checking = 2,8,14 | Neutralising = 4,10,16.",
            "Add all 18 scores. Maximum is 72. A score of 21 or above suggests clinically significant OCD.",
        ],
        "references": [
            "Foa EB, Huppert JD, Leiberg S, et al. (2002). The Obsessive-Compulsive Inventory: "
            "development and validation of a short version. Psychol Assess, 14(4):485–496.",
            "American Psychiatric Association. (2013). DSM-5: Obsessive-Compulsive Disorder (300.3 / F42).",
        ],
        "questions": [
            "I have saved up so many things that they get in the way",
            "I check things more often than necessary",
            "I get upset if objects are not arranged properly",
            "I feel compelled to count while I am doing things",
            "I find it difficult to touch an object when I know it has been touched by strangers or certain people",
            "I find it difficult to control my own thoughts",
            "I collect things I don't need",
            "I repeatedly check doors, windows, drawers, etc.",
            "I get upset if others change the way I have arranged things",
            "I feel I have to repeat certain numbers",
            "I sometimes have to wash or clean myself simply because I feel contaminated",
            "I am upset by unpleasant thoughts that come into my mind against my will",
            "I avoid throwing things away because I am afraid I might need them later",
            "I repeatedly check gas and water taps and light switches after turning them off",
            "I need things to be arranged in a particular order",
            "I feel that there are good and bad numbers",
            "I wash my hands more often and longer than necessary",
            "I frequently get nasty thoughts and have difficulty in getting rid of them",
        ],
        "explanation": [
            "[Hoarding] You keep accumulating things — objects, papers, items — far beyond what you need, to the point where they take up space and interfere with your ability to use your home or workspace normally.",
            "[Checking] You feel the need to double or triple-check things — whether you turned off the stove, locked the door, sent an email correctly — far more than most people do, driven by doubt and fear of error.",
            "[Ordering] You feel strong discomfort or distress if objects in your environment are not in a specific arrangement, order, or position. The 'wrongness' feels unbearable until things are set right.",
            "[Neutralising] You feel compelled to count things — steps, tiles, words, objects — as you do everyday activities. This counting feels necessary and you feel anxious or compelled if you miss it.",
            "[Washing] A fear of contamination from touching things others have touched — surfaces, objects, hands. The discomfort drives avoidance or the need to wash after contact.",
            "[Obsessing] Intrusive, unwanted thoughts that you cannot control or dismiss — violent, sexual, blasphemous, or disturbing thoughts that pop into your mind and cause significant distress.",
            "[Hoarding] Collecting and keeping items that have no real use or value — perhaps 'just in case' you need them — even when accumulating them causes problems in your living space.",
            "[Checking] Repeatedly checking locks, windows, doors, drawers — going back multiple times even after you know you have already checked — driven by persistent doubt and fear of negative consequences.",
            "[Ordering] Feeling upset or anxious when someone moves your belongings, rearranges items on your desk, or disrupts the order you have created. Restoring order becomes urgent.",
            "[Neutralising] Feeling that certain numbers are 'good' or 'safe' and others are 'bad' or 'dangerous', and feeling compelled to avoid the bad numbers or do things a certain number of times.",
            "[Washing] Washing or cleaning yourself — hands, body — not because you are visibly dirty, but because you feel contaminated by something you touched or were near, even if the risk was not real.",
            "[Obsessing] Disturbing, unwanted thoughts — perhaps violent, sexual, or shocking — that force themselves into your mind and cause significant distress. You know they are wrong but cannot stop them.",
            "[Hoarding] Difficulty throwing things away because you are afraid you will need them later. Even broken, old, or useless items feel too risky to discard.",
            "[Checking] Repeatedly going back to check that gas, water, or electrical appliances have been turned off or are safe — sometimes many times, sometimes returning home to check — despite knowing you already did so.",
            "[Ordering] A need for things to be in a very specific order, symmetry, or arrangement. If something is not 'just right', you feel strong discomfort or an urge to fix it immediately.",
            "[Neutralising] A belief that numbers carry good or bad meaning — for example, that 7 is safe and 13 is dangerous — influencing your everyday decisions and routines.",
            "[Washing] Washing your hands more times or for longer than necessary — perhaps with a specific ritual or sequence — because they still feel 'not clean enough' even after washing.",
            "[Obsessing] Recurring intrusive thoughts that are unpleasant or frightening, which are hard to dismiss or control, and which continue to bother you throughout the day.",
        ],
        "options": [
            ("Not at all", 0),
            ("A little", 1),
            ("Moderately", 2),
            ("A lot", 3),
            ("Extremely", 4),
        ],
        "scoring": [
            (
                0,
                20,
                "Below clinical threshold — OCD unlikely if no significant functional impairment; monitor.",
            ),
            (
                21,
                40,
                "Mild to moderate OCD symptoms — clinical interview recommended; CBT with ERP referral if impairment is present.",
            ),
            (
                41,
                60,
                "Moderate to severe OCD — ERP therapy; consider SSRI pharmacotherapy alongside therapy.",
            ),
            (
                61,
                72,
                "Severe OCD — intensive ERP plus pharmacotherapy; specialist referral required.",
            ),
        ],
    },
    "SDS": {
        "title": "Zung Self-Rating Depression Scale",
        "method": "index",
        "reverse_scored": (1, 4, 5, 10, 11, 13, 15, 16, 17, 19),
        "description": (
            "The Zung SDS is a 20-item self-report questionnaire developed to assess the level of "
            "depression in adults. It measures both affective and physiological symptoms of "
            "depression, covering mood, physical symptoms, psychomotor activity, and psychological "
            "symptoms. Ten items are worded negatively (symptoms of depression) and ten are worded "
            "positively (indicators of wellness, which are reverse-scored). The raw score is "
            "converted to an SDS Index by dividing by 80 and multiplying by 100."
        ),
        "instructions": [
            "Read each statement and decide how much it applies to how you have been feeling RECENTLY.",
            "Choose: 1 = A little of the time, 2 = Some of the time, 3 = Good part of the time, 4 = Most of the time.",
            "REVERSE SCORED items (2, 5, 6, 11, 12, 14, 16, 17, 18, 20): For these questions, score is reversed: 1→4, 2→3, 3→2, 4→1.",
            "Add all 20 scores (after reversing the appropriate items). Raw score range: 20–80.",
            "SDS Index = (Raw Score ÷ 80) × 100. Use the index to determine severity level.",
            "NOTE: Item 19 (feeling others would be better off without you) — any response above 'A little of the time' requires immediate clinical follow-up.",
        ],
        "references": [
            "Zung WWK. (1965). A self-rating depression scale. Arch Gen Psychiatry, 12(1):63–70.",
            "American Psychiatric Association. (2013). DSM-5: Major Depressive Disorder (296.xx); "
            "Persistent Depressive Disorder / Dysthymia (300.4 / F34.1).",
        ],
        "questions": [
            "I feel down-hearted and blue",
            "Morning is when I feel the best [REVERSE SCORED]",
            "I have crying spells or feel like it",
            "I have trouble sleeping at night",
            "I eat as much as I used to [REVERSE SCORED]",
            "I still enjoy sex [REVERSE SCORED]",
            "I notice that I am losing weight",
            "I have trouble with constipation",
            "My heart beats faster than usual",
            "I get tired for no reason",
            "My mind is as clear as it used to be [REVERSE SCORED]",
            "I find it easy to do the things I used to [REVERSE SCORED]",
            "I am restless and can't keep still",
            "I feel hopeful about the future [REVERSE SCORED]",
            "I am more irritable than usual",
            "I find it easy to make decisions [REVERSE SCORED]",
            "I feel that I am useful and needed [REVERSE SCORED]",
            "My life is pretty full [REVERSE SCORED]",
            "I feel that others would be better off if I were dead",
            "I still enjoy the things I used to do [REVERSE SCORED]",
        ],
        "explanation": [
            "The core emotional symptom of depression — feeling sad, low, or emotionally down most of the time. This is the persistent sadness that is the hallmark of a depressive episode.",
            "[REVERSE] Depression often causes mood to be lowest in the morning and improve slightly as the day goes on. Feeling best in the morning is a positive sign; not feeling this way suggests depression.",
            "Crying easily or feeling like you want to cry, sometimes without a clear reason. This emotional lability is common in depression and reflects difficulty regulating emotions.",
            "Difficulty falling asleep, staying asleep, or waking early — all common in depression. Poor sleep both results from and worsens depressive symptoms in a harmful cycle.",
            "[REVERSE] Eating normally is a sign of wellbeing. Depression often reduces appetite significantly. If you are eating much less than before, this suggests depressive changes in appetite.",
            "[REVERSE] Loss of interest in sex is a common symptom of depression. Still enjoying sex suggests that interest and pleasure drive (hedonia) are preserved.",
            "Losing weight without trying — due to reduced appetite and diminished interest in food. This is one of the physical ('vegetative') symptoms of depression.",
            "Constipation can be a physical symptom of depression due to slowed body functions and reduced activity. It reflects the physiological impact of depression on the body.",
            "An increased or irregular heartbeat (palpitations) that can occur in depression, often related to anxiety that accompanies it, or as a physiological stress response.",
            "Persistent, unexplained fatigue — feeling drained even after rest or without doing anything demanding. This profound tiredness is one of the most common and disabling symptoms of depression.",
            "[REVERSE] Depression affects cognitive function — making it harder to concentrate, think clearly, or remember things. Clear thinking is a sign of wellness; difficulty thinking suggests depression.",
            "[REVERSE] Everyday tasks that used to be easy — cooking, working, socialising — feel effortful or impossible. If you can still do things easily, that is a positive sign.",
            "Psychomotor agitation — an inner restlessness that makes it hard to sit still, relax, or settle. You may pace, fidget, or feel unable to stop moving, which is physically and mentally exhausting.",
            "[REVERSE] Feeling hopeful about the future is a sign of psychological wellbeing. Hopelessness — believing the future will be bad or that nothing will improve — is a core feature of depression.",
            "Feeling more short-tempered, snappy, or irritable than your normal self. In depression, irritability and low frustration tolerance are common, especially in men.",
            "[REVERSE] Depression impairs decision-making. Finding it easy to make decisions is a sign of clear thinking and normal function. Difficulty deciding even small things is a depression symptom.",
            "[REVERSE] Feeling that you contribute to others and that your presence matters. Depression often brings feelings of worthlessness. Feeling useful and needed reflects positive self-concept.",
            "[REVERSE] Feeling that your life has meaning, activity, and richness. Depression empties life of this sense of fullness. Feeling that life is full suggests preserved quality of life.",
            "Passive suicidal ideation — thoughts that others would be better off without you, or that you would be better off dead. ANY response above 'A little' requires immediate clinical assessment.",
            "[REVERSE] Anhedonia — loss of pleasure in activities previously enjoyed — is a key depression symptom. Still enjoying previous activities suggests hedonic capacity is preserved.",
        ],
        "options": [
            ("A little of the time", 1),
            ("Some of the time", 2),
            ("Good part of the time", 3),
            ("Most of the time", 4),
        ],
        "reverse_scored_items": [1, 4, 5, 10, 11, 13, 15, 16, 17, 19],
        "scoring": [
            (
                20,
                49,
                "Within normal range (SDS Index <50) — no significant depressive symptoms detected.",
            ),
            (
                50,
                59,
                "Mildly depressed (SDS Index 50–59) — monitoring; self-care and psychoeducation recommended.",
            ),
            (
                60,
                69,
                "Moderately depressed (SDS Index 60–69) — clinical evaluation; therapy and possible antidepressant medication.",
            ),
            (
                70,
                100,
                "Severely depressed (SDS Index ≥70) — urgent psychiatric referral; high-risk assessment required.",
            ),
        ],
    },
    "BAI": {
        "title": "Beck Anxiety Inventory",
        "description": (
            "The BAI is a 21-item self-report questionnaire developed by Aaron T. Beck to measure "
            "the severity of anxiety symptoms, particularly those associated with anxiety disorders "
            "rather than depression (discriminant validity). It focuses heavily on somatic and "
            "cognitive symptoms of anxiety such as heart pounding, trembling, fear of dying, and "
            "feeling of losing control. Each item is rated from 0 to 3, giving a total range of "
            "0–63. It is widely used in clinical research and practice for Panic Disorder, GAD, "
            "and Social Anxiety Disorder."
        ),
        "instructions": [
            "Think about how you have been feeling over the PAST MONTH, including today.",
            "Below is a list of common symptoms of anxiety. Read each item carefully.",
            "For each symptom, indicate how much it has bothered you.",
            "Choose: 0 = Not at all, 1 = Mildly (it did not bother me much), 2 = Moderately (it was very unpleasant but I could stand it), 3 = Severely (I could barely stand it).",
            "Add all 21 scores together. Maximum total is 63.",
        ],
        "references": [
            "Beck AT, Epstein N, Brown G, Steer RA. (1988). An inventory for measuring clinical "
            "anxiety: Psychometric properties. J Consult Clin Psychol, 56(6):893–897.",
            "American Psychiatric Association. (2013). DSM-5: Generalised Anxiety Disorder (300.02); "
            "Panic Disorder (300.01); Social Anxiety Disorder (300.23).",
        ],
        "questions": [
            "Numbness or tingling",
            "Feeling hot",
            "Wobbliness in legs",
            "Unable to relax",
            "Fear of the worst happening",
            "Dizzy or lightheaded",
            "Heart pounding or racing",
            "Unsteady",
            "Terrified or afraid",
            "Nervous",
            "Feeling of choking",
            "Hands trembling",
            "Shaky or unsteady",
            "Fear of losing control",
            "Difficulty breathing",
            "Fear of dying",
            "Scared",
            "Indigestion or discomfort in abdomen",
            "Faint or lightheaded",
            "Face flushed",
            "Hot or cold sweats",
        ],
        "explanation": [
            "A tingling or 'pins and needles' sensation in parts of the body — hands, feet, face — that occurs during anxiety, often caused by hyperventilation or restricted blood flow from tension.",
            "Feeling suddenly warm or flushed, especially in the face or chest, as part of an anxiety or panic response. The body's fight-or-flight system is raising core temperature.",
            "Your legs feel weak, wobbly, or unreliable — like they might give way. This happens when anxiety causes muscle tension changes and altered blood flow, making walking feel uncertain.",
            "An inability to settle, let go of tension, or feel at ease — even in a safe, comfortable setting. The mind and body remain in a state of readiness and alertness that doesn't switch off.",
            "A cognitive symptom — the persistent thought or fear that something terrible is about to happen. The 'what if' thinking that spirals toward catastrophic outcomes.",
            "Feeling dizzy, lightheaded, or unsteady — as if you might faint. Often caused by hyperventilation during anxiety, which changes blood CO2 levels and reduces blood flow to the brain.",
            "The heart beating rapidly, forcefully, or irregularly — sometimes called palpitations. This is the sympathetic nervous system activating in response to perceived threat.",
            "A general physical instability or shakiness — feeling as if you cannot balance properly or might fall. Related to muscle tension and altered body awareness during high anxiety.",
            "An intense emotional state of fear or terror — not a vague worry, but a strong, acute feeling of dread. This is a cardinal feature of panic attacks and severe anxiety.",
            "The general state of anxious tension, unease, and apprehension. Feeling 'on edge' or jittery — the baseline anxiety state that makes everything feel more threatening.",
            "A sensation of tightness in the throat or chest that makes swallowing difficult or creates a feeling of being unable to get enough air. Often occurs during panic attacks.",
            "Visible or felt shaking of the hands — a physical symptom of anxiety caused by adrenaline release during the fight-or-flight response.",
            "A general body shakiness or trembling — not just hands — that comes with intense anxiety or panic. The whole body feels unsteady or quivery.",
            "A cognitive fear symptom — the worry that you are about to 'snap', behave in an uncontrollable way, go mad, or lose your grip on reality. Common in panic disorder.",
            "Feeling short of breath, unable to take a full breath, or breathing faster than normal (hyperventilation). This is one of the most alarming physical symptoms of panic.",
            "The thought that you are dying — often during a panic attack when heart racing, chest tightness, and shortness of breath are misinterpreted as signs of a heart attack or medical emergency.",
            "A general emotional state of fear — a sense of danger, threat, or alarm without always being able to identify exactly what you are scared of.",
            "Stomach discomfort, nausea, or an upset stomach associated with anxiety. The gut-brain connection means anxiety commonly manifests as gastrointestinal discomfort.",
            "Feeling as though you are about to faint — lightheadedness, visual dimming, or a drop in energy. Caused by changes in blood pressure and circulation during anxiety.",
            "Redness or warmth in the face — blushing or flushing — as part of the anxiety response, triggered by changes in blood vessel dilation near the skin surface.",
            "Alternating sensations of being very hot (sweating) and very cold (chills or goosebumps). The body's thermoregulation is disrupted during intense anxiety or panic.",
        ],
        "options": [
            ("Not at all", 0),
            ("Mildly — it did not bother me much", 1),
            ("Moderately — very unpleasant but I could stand it", 2),
            ("Severely — I could barely stand it", 3),
        ],
        "scoring": [
            (
                0,
                7,
                "Minimal anxiety — no clinical intervention needed; routine monitoring recommended.",
            ),
            (
                8,
                15,
                "Mild anxiety — psychoeducation, monitor for progression, lifestyle interventions.",
            ),
            (
                16,
                25,
                "Moderate anxiety — clinical evaluation; CBT and/or pharmacotherapy (SSRIs/SNRIs) recommended.",
            ),
            (
                26,
                63,
                "Severe anxiety — urgent clinical evaluation; combined treatment approach required immediately.",
            ),
        ],
    },
}
