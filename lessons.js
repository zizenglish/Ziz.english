const LESSONS = [
    {
        title: "Writing - Education (IELTS)",
        level: "B2",
        type: "Lesson plan",
        category: "Exam",
        description: "Interactive IELTS lesson exploring the education, learning how to reach 8.5 in writing task 2.",
        file: "lessons/IELTS_Writing_Task_2.html"
    },
    {
        title: "Wisdom Temple",
        level: "C1",
        type: "Lesson plan",
        category: "Culture & Trends",
        description: "Advanced C1 interactive lesson exploring philosophical concepts and rich vocabulary.",
        file: "lessons/Wisdom_Temple.html"
    },
    {
        title: "Great American Food Quest",
        level: "B1",
        type: "Vocabulary",
        category: "Daily Life",
        description: "A fun culinary journey exploring iconic American dishes and food vocabulary. Start the missions - collect your stamps",
        file: "lessons/great_american_food_quest.html"
    },
    {
        title: "Perfect Saturday",
        level: "A2",
        type: "Speaking",
        category: "Daily Life",
        description: "Talk about weekend routines, hobbies, and planning the ideal Saturday.",
        file: "lessons/perfect_saturday.html"
    },
    {
        title: "Family",
        level: "A1",
        type: "Lesson plan",
        category: "Daily Life",
        description: "Learn essential family member vocabulary and talk about your relatives.",
        file: "lessons/family.html"
    },
    {
        title: "Souvenirs",
        level: "A1",
        type: "Lesson plan",
        category: "Travel & Places",
        description: "Learn useful phrases and vocabulary to buy souvenirs when traveling abroad.",
        file: "lessons/Souvenir_Hunt.html"
    },
    {
        title: "Animals Little Wildlife Club",
        level: "A1",
        type: "Vocabulary",
        category: "Nature & Animals",
        description: "Discover wild animals, their habitats, and fun facts in an interactive wildlife club.",
        file: "lessons/Animals_Little_Wildlife_Club.html"
    },
    {
        title: "Just a Normal Day",
        level: "A1",
        type: "Listening",
        category: "Daily Life",
        description: "Practice listening comprehension with everyday routines, telling the time, and daily habits.",
        file: "lessons/just_a_normal_day.html"
    },
    {
        title: "The Working Life",
        level: "A1",
        type: "Vocabulary",
        category: "Work & Study",
        description: "Explore common jobs, workplaces, and basic phrases to describe what people do.",
        file: "lessons/The_Working_Life_Jobs.html"
    },
    {
        title: "A Day in My Life",
        level: "A1",
        type: "Listening",
        category: "Daily Life",
        description: "Slow English podcast lesson to practice listening to daily schedules and simple activities.",
        file: "lessons/a_day_in_my_life_slow_english_podcast.html"
    },
    {
        title: "City Mouse & Country Mouse",
        level: "A1",
        type: "Listening",
        category: "Literature",
        description: "Discover a classic story comparing bustling city life and quiet countryside living through listening and reading tasks. Dive directly into the book!",
        file: "lessons/city_mouse_country_mouse.html"
    },
    {
        title: "Feelings & Emotions",
        level: "A1",
        type: "Vocabulary",
        category: "Health & Wellness",
        description: "Learn how to express moods, feelings, and emotions in everyday conversations.",
        file: "lessons/feelings_emotions.html"
    },
    {
        title: "Food & Drink",
        level: "A1",
        type: "Vocabulary",
        category: "Daily Life",
        description: "Essential vocabulary for meals, groceries, drinks, and practise with listening and reading activities",
        file: "lessons/food_drink.html"
    },
    {
        title: "Have to",
        level: "A1",
        type: "Grammar",
        category: "Daily Life",
        description: "Practice using 'have to' and 'don't have to', 'must' and 'mustn't' to talk about rules, obligations, and chores + revise usage of 'can'.",
        file: "lessons/have_to.html"
    },
    {
        title: "Here and There",
        level: "A1",
        type: "Grammar",
        category: "Daily Life",
        description: "Interactive practice contrasting Present Simple for routines and Present Continuous for actions happening now.",
        file: "lessons/here_and_there_present_simple_vs_present_continuous_interactive_lesson.html"
    },
    {
        title: "I Feel Sick",
        level: "A1",
        type: "Vocabulary",
        category: "Health & Wellness",
        description: "Learn common symptoms, illnesses, and how to talk to a doctor.",
        file: "lessons/medical_case_study.html"
    },
     {
        title: "Present Perfect vs. Past Simple",
        level: "B1",
        type: "Grammar",
        category: "Daily Life",
        description: "Master finished past events and life experiences with interactive dialogues, listening dictation, and practice.",
        files: {
            lesson: "lessons/present_perfect_vs_past_simple_lesson.html",
            practice: "lessons/present_perfect_vs_past_simple_practice.html",
            homework: "lessons/present_perfect_vs_past_simple_homework.html"
        }
    },
      {
        title: "Relationship",
        level: "A2",
        type: "Vocabulary",
        category: "Daily life",
        description: "Learn common phrasal verbs related to the relationship. Learn about question words and sunject/object questions.",
        files: {
         lesson:   "lessons/relationships.html",
            homework: "lessons/relationship_homework.html"
}
    },
    {
        title: "5 Days in Paris",
        level: "B1",
        type: "Lesson plan",
        category: "Travel & Places",
        description: "Explore a 5-day Paris itinerary, practise collocations with GO, role-play a tourist and blogger, and complete interactive reading tasks.",
        file: "lessons/five_days_in_paris.html"
    },
     {
        title: "AHS English B2 Interactive Mock Exam",
        level: "B2",
        type: "Lesson plan",
        category: "Exam",
        description: "Practice taking the B2-level test as in the real environment.",
        file: "lessons/AHS_English_B2_Interactive_Mock_Exam.html"
    },
    {
        title: "Main character energy",
        level: "B1",
        type: "Lesson plan",
        category: "Daily Life",
        description: "Explore aesthetic trends and social media culture at B1. Discover used to, would, be used to, and get used to.",
        file: "lessons/main_character_energy.html"
    },
      {
        title: "IELTS Listening & Grammar",
        level: "B2",
        type: "Lesson plan",
        category: "Exam",
        description: "Build B1-to-B2 IELTS Listening accuracy by spotting distractors, changed plans, and contrast cues (was going to, was supposed to, meant to, although, despite, whereas) across 90 minutes of guided practice, Part 2 & Part 3 simulations, and speaking tasks.",
        file: "lessons/ielts_listening.html"
    },
     {
        title: "Thrifting is a trend",
        level: "B1",
        type: "Lesson plan",
        category: "Culture & Trends",
        description: "Explore second-hand shopping, hidden market gems, and upcycling at A2–B1 level through a 60-minute interactive lesson with 10 vocabulary items, reading tasks, too vs. enough practice, two-speaker listening, and role-play.",
        file: "lessons/thrift_and_secondhand_finds.html"
    },
{
    title: "The Fine Art of Pushing Back: Boundaries, Diplomacy & Difficult Conversations",
    level: "C1",
    type: "Lesson plan",
    category: "Communication & Work",
    description: "Practise C1 diplomacy, pushback, and boundary-setting through 10 high-nuance expressions, analytical reading, inversion and contrast structures, two-speaker listening, and negotiation role-plays.",
    files: {
        lesson: "lessons/c1_art_of_pushing_back.html",
        practice: "lessons/c1_speaking_lab_boundaries.html"
    }
},
       {
        title: "Appearance",
        level: "A2",
        type: "Lesson plan",
        category: "Daily Life",
        description: "...",
        file: "lessons/Appearance.html"
    },
    {
    title: "IELTS Speaking",
    level: "B2",
    type: "Speaking",
    category: "Exam",
    description: "Practise IELTS Speaking with structured prompts, useful phrases, and exam tasks.",
    files: {
        lesson: "lessons/IELTS_Speaking_Student.html",
        teacher: "lessons/IELTS_Speaking_Teacher.html"
    }
},
{
    title: "Control Test Prep: Conditionals, Clauses, Modals & -ed/-ing",
    level: "A2-B1",
    type: "Grammar",
    category: "Exam",
    description: "Complete A2/B1 grammar revision and 45-minute mock control test covering First & Second Conditionals, when/unless/as clauses, relative clauses, modal verbs, and -ed/-ing adjectives.",
    file: "lessons/a2b1_control_test_prep.html"
},
    {
     title: "Pompeii",
    level: "B2",
    type: "Lesson plan",
    category: "Exam",
    description: "Explore the last days of Pompeii and improve your writing.",
    file: "lessons/Pompeii_The Last Days.html"
   },
    {
        title: "Speaking Reset - Lesson 1 (IELTS)",
        level: "B1",
        type: "Interactive lesson",
        category: "Exam",
        description: "Diagnostic and corrective B1 IELTS Speaking lesson focused on spotting recurring errors, expanding sentences, and comparing a first and second Part 2 attempt.",
        file: "lessons/IELTS_Speaking_Reset_Lesson_1.html"
    },
    {
    title: "How Do You Feel in Winter?",
    level: "A1",
    type: "Vocabulary & Speaking",
    category: "Seasons & Lifestyle",
    description: "Learn essential A1 winter vocabulary for clothes, weather, and emotions through dialogue listening, short reading texts, a photo observation round, and question-building practice.",
    file: "lessons/how_do_you_feel_in_winter.html"
},
    {
    title: "The Winter Wonderland - Winter Blues",
    level: "B1-B2",
    type: "Lesson plan",
    category: "Lifestyle",
    description: "Interactive winter-themed lesson exploring the winter blues, seasonal wellbeing, useful vocabulary, reading comprehension, weather-based planning, creative challenges and engaging speaking activities.",
    file: "lessons/winter_wonderland_lesson.html"
},
    {
    title: "The Joy of Waiting",
    level: "B2-C1",
    type: "Lesson plan",
    category: "Lifestyle & Psychology",
    description: "Explore the psychology of anticipation and delayed gratification through bluffing games, an early-Christmas comedy sketch, festive Threads posts, reframing and negotiation language, role-play, a 12-door advent challenge, and a 12-month waiting plan.",
    file: "lessons/the_joy_of_waiting.html"
},
    {
    title: "Christmas Markets in Germany",
    level: "A2–B1",
    type: "Interactive lesson",
    category: "Culture & Traditions",
    description: "An interactive Christmas adventure through the festive markets of Germany! Explore German Christmas traditions, discover regional specialities, learn useful vocabulary, complete reading challenges, visit market stalls, practise shopping conversations and manage a €50 budget. Develop reading and speaking skills through fun quizzes, role-plays and a final creative challenge.",
    files: {
        lesson: "lessons/Christmas_Markets_in_Germany_A2-B1_Lesson.html",
        journal: "lessons-christmas-markets-2008.pdf"
    }
},
    {
  title: "Secret Santa: The Mystery Gift",
  level: "A2",
  type: "Interactive game",
  category: "Holidays & Traditions",
  description: "Solve a Christmas office mystery! Meet four colleagues, read clues, match mixed-up presents to the right people, fix a delivery mix-up and finish with a short speaking task. Practise likes, dislikes, hobbies and gift vocabulary. About 15–20 minutes.",
  file: "lessons/secret_santa_mystery_gift.html"
},
    {
    title: "Where is Christmas? — Prepositions",
    level: "A1+",
    type: "Interactive lesson",
    category: "Grammar",
    description: "A festive 60-minute interactive grammar adventure! Learn IN, AT, ON, FOR and WITH through very clear step-by-step explanations, visual examples, Christmas vocabulary, quizzes and speaking activities. Practise prepositions of place and time, FOR for recipients and special occasions (including birthdays), and WITH for people, tools and instruments. Help Santa wrap presents, decorate cookies and plan a Christmas party while mastering essential English grammar.",
    file: "lessons/Christmas_Grammar_Prepositions.html"
},
    {
    title: "The Christmas Timekeeper: The Night Christmas Disappeared",
    level: "B2",
    type: "Lesson plan",
    category: "Exam",
    description: "Narrative B2 First-style adventure across six archive chapters featuring inference reading, multiple matching, cloze tests, word formation, key word transformations, essay/review writing, speaking tasks, and a vocabulary notebook.",
    file: "lessons/the_christmas_timekeeper.html"
},
    {
    title: "The Last 7 Days of the Year",
    level: "B1",
    type: "Speaking & Reading",
    category: "Christmas & New Year",
    description: "An immersive 90-minute Christmas and New Year adventure. Explore six festive destinations, choose thoughtful gifts, discover heartwarming Christmas stories, negotiate plans in a snowbound cabin, solve unexpected holiday problems, organise a New Year's Eve celebration, and reflect on the year. Develop speaking fluency, reading comprehension, vocabulary, storytelling, and communication skills through interactive missions, role-plays, and real-life challenges.",
    file: "lessons/last_7_days_of_the_year.html"
},
    {
    title: "NEW YEAR EXPRESS — The Journey to Midnight",
    level: "A1+–A2",
    type: "Speaking & Vocabulary",
    category: "Winter & New Year",
    description: "All aboard the New Year Express! Embark on a magical 60-minute winter adventure through six interactive railway stations. Complete your passenger ticket, choose gifts for fellow travellers, order food at the cosy train café, explore a snowy town, organise a New Year's Eve party on a budget, and share your memories and plans for the year ahead. Practise everyday vocabulary, present continuous, past simple and future forms through role-plays, problem-solving, real-life decisions and personalised speaking challenges.",
    file: "lessons/new_year_express_journey_to_midnight.html"
},
    {
    title: "The 11:59 Club — A New Year's Eve Experience",
    level: "B2",
    type: "Speaking, Reading & Writing",
    category: "Holidays & Personal Development",
    description: "Step into an exclusive New Year's Eve club and explore five immersive rooms through thought-provoking reading, spontaneous conversations, critical thinking, event planning, and reflective writing. Develop B2 vocabulary, express nuanced opinions, negotiate, and imagine the year ahead.",
    file: "lessons/the_1159_club.html"
},
];
