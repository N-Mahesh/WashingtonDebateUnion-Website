/* The table of contents for the whole site.
   The menus, course pages and Next buttons are all built from this list.

   To rename a page in the menus, change its title here (and the <h1> in the page itself).
   To add a page, make the .html file, then add a line where you want it to appear.
   type can be: video, article, practice, quiz or tool. */

const CURRICULUM = [
  {
    id: "ld",
    title: "Lincoln-Douglas debate",
    units: [
      {
        title: "How a round works",
        about: "What LD is, what you argue about, and who speaks when.",
        lessons: [
          {
            title: "What LD is",
            items: [
              { type: "video", page: "what-is-ld", title: "What is Lincoln-Douglas debate?", time: "3 min" },
              { type: "article", page: "resolutions", title: "What you argue about", time: "3 min" },
              { type: "practice", page: "read-the-resolution", title: "Read the resolution", time: "7 questions" }
            ]
          },
          {
            title: "Who speaks when",
            items: [
              { type: "video", page: "round-order", title: "The order of a round", time: "2 min" },
              { type: "article", page: "speech-times", title: "Who speaks, and for how long", time: "2 min" },
              { type: "practice", page: "put-it-in-order", title: "Put the round in order", time: "6 questions" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-rounds", title: "Quiz: how a round works", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Building a case",
        about: "The speech you write before the tournament, for both sides.",
        lessons: [
          {
            title: "The affirmative case",
            items: [
              { type: "video", page: "affirmative-case", title: "What goes in the 1AC", time: "3 min" },
              { type: "article", page: "parts-of-a-case", title: "The parts of a case", time: "3 min" }
            ]
          },
          {
            title: "Contentions",
            items: [
              { type: "video", page: "contentions", title: "How a contention is built", time: "1 min" },
              { type: "article", page: "writing-a-contention", title: "Writing a contention", time: "2 min" },
              { type: "practice", page: "label-a-contention", title: "Label a contention", time: "6 questions" },
              { type: "practice", page: "write-a-contention", title: "Write your own contention", time: "Writing" }
            ]
          },
          {
            title: "Evidence",
            items: [
              { type: "article", page: "evidence", title: "Finding evidence and using it honestly", time: "3 min" },
              { type: "practice", page: "use-the-evidence", title: "Use the evidence", time: "6 questions" }
            ]
          },
          {
            title: "The negative case",
            items: [
              { type: "video", page: "negative-case", title: "What goes in the 1NC", time: "2 min" },
              { type: "article", page: "building-the-negative", title: "Building the negative", time: "2 min" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-cases", title: "Quiz: building a case", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Framework",
        about: "How you tell the judge what matters most, before you argue about anything else.",
        lessons: [
          {
            title: "What a framework does",
            items: [
              { type: "video", page: "what-is-framework", title: "What is a framework?", time: "2 min" },
              { type: "article", page: "value-and-criterion", title: "Value and criterion", time: "3 min" },
              { type: "practice", page: "value-or-criterion", title: "Value or criterion?", time: "6 questions" }
            ]
          },
          {
            title: "The two you’ll see most",
            items: [
              { type: "video", page: "util-and-structural-violence", title: "Util and structural violence", time: "1 min" },
              { type: "article", page: "two-common-frameworks", title: "How the two frameworks judge a round", time: "3 min" },
              { type: "practice", page: "which-framework", title: "Which framework is talking?", time: "5 questions" }
            ]
          },
          {
            title: "Arguing about framework",
            items: [
              { type: "video", page: "arguing-framework", title: "Arguments for each framework", time: "4 min" },
              { type: "article", page: "winning-framework", title: "Four ways to argue framework", time: "2 min" },
              { type: "practice", page: "answer-a-framework", title: "Answer a framework", time: "Writing" }
            ]
          },
          {
            title: "Going further",
            items: [
              { type: "article", page: "other-frameworks", title: "Other frameworks you’ll meet", time: "2 min" }
            ]
          },
          {
            title: "Put it together",
            items: [
              { type: "practice", page: "write-a-case", title: "Write a short case", time: "Writing" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-framework", title: "Quiz: framework", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Cross-examination",
        about: "Three minutes of questions, and how to make them count.",
        lessons: [
          {
            title: "Asking and answering",
            items: [
              { type: "video", page: "cross-examination", title: "What cross-ex is for", time: "3 min" },
              { type: "article", page: "asking-questions", title: "Asking good questions", time: "3 min" },
              { type: "article", page: "answering-questions", title: "Answering questions", time: "2 min" }
            ]
          },
          {
            title: "Practice",
            items: [
              { type: "practice", page: "pick-the-question", title: "Pick the better question", time: "6 questions" },
              { type: "practice", page: "plan-a-cross-ex", title: "Plan a cross-ex", time: "Writing" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-cross-ex", title: "Quiz: cross-examination", time: "6 questions" }
            ]
          }
        ]
      },
      {
        title: "Rebuttals",
        about: "Answering what they said, and keeping your own arguments standing.",
        lessons: [
          {
            title: "Flowing",
            items: [
              { type: "article", page: "flowing", title: "How to take notes in a round", time: "2 min" },
              { type: "practice", page: "listen-and-flow", title: "Listen and flow", time: "Listening" }
            ]
          },
          {
            title: "Answering an argument",
            items: [
              { type: "video", page: "types-of-response", title: "The main kinds of response", time: "5 min" },
              { type: "article", page: "five-responses", title: "Five ways to answer an argument", time: "3 min" },
              { type: "practice", page: "name-the-response", title: "Name the response", time: "6 questions" },
              { type: "practice", page: "answer-this", title: "Answer this argument", time: "Writing" }
            ]
          },
          {
            title: "The rebuttal speeches",
            items: [
              { type: "video", page: "rebuttal-speeches", title: "The 1AR, 2NR and 2AR", time: "3 min" },
              { type: "article", page: "planning-rebuttals", title: "Planning your rebuttals", time: "3 min" },
              { type: "practice", page: "can-you-say-that", title: "Can you say that?", time: "7 questions" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-rebuttals", title: "Quiz: rebuttals", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Weighing and voters",
        about: "Why your arguments matter more, and how to end the debate.",
        lessons: [
          {
            title: "Weighing",
            items: [
              { type: "video", page: "weighing", title: "Three ways to weigh", time: "2 min" },
              { type: "article", page: "magnitude-timeframe-probability", title: "Magnitude, timeframe, probability", time: "3 min" },
              { type: "practice", page: "name-the-weighing", title: "Which kind of weighing?", time: "5 questions" }
            ]
          },
          {
            title: "Voters",
            items: [
              { type: "article", page: "voters", title: "Ending the round", time: "2 min" },
              { type: "practice", page: "write-the-ending", title: "Write a 2AR ending", time: "Writing" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-weighing", title: "Quiz: weighing and voters", time: "6 questions" }
            ]
          }
        ]
      },
      {
        title: "Your first tournament",
        about: "What the day looks like, who’s judging, and a timer to practice with.",
        lessons: [
          {
            title: "Before you go",
            items: [
              { type: "article", page: "tournament-day", title: "What happens at a tournament", time: "2 min" },
              { type: "article", page: "judges", title: "Reading your judge", time: "2 min" }
            ]
          },
          {
            title: "Practice round",
            items: [
              { type: "tool", page: "round-timer", title: "Round timer", time: "Tool" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "extemp",
    title: "Extemporaneous speaking",
    units: [
      {
        title: "How extemp works",
        about: "One question, 30 minutes to prepare, 7 minutes to speak.",
        lessons: [
          {
            title: "The event",
            items: [
              { type: "video", page: "what-is-extemp", title: "What is extemp?", time: "2 min" },
              { type: "article", page: "the-event", title: "From the draw to the ballot", time: "2 min" },
              { type: "practice", page: "know-the-rules", title: "Know the rules", time: "7 questions" }
            ]
          }
        ]
      },
      {
        title: "The 30 minutes",
        about: "Choosing a question, researching it, and writing down as little as you can.",
        lessons: [
          {
            title: "Choosing a question",
            items: [
              { type: "video", page: "prepping-a-speech", title: "Prepping a speech", time: "2 min" },
              { type: "article", page: "choosing-a-question", title: "Choosing a question", time: "2 min" },
              { type: "practice", page: "pick-a-question", title: "Pick a question", time: "5 questions" }
            ]
          },
          {
            title: "The prep sheet",
            items: [
              { type: "article", page: "the-prep-sheet", title: "What to write down", time: "3 min" },
              { type: "practice", page: "trim-the-notes", title: "Trim the notes", time: "4 questions" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-prep", title: "Quiz: the event and prep", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Introductions",
        about: "Six parts, in order, in under 90 seconds.",
        lessons: [
          {
            title: "The six parts",
            items: [
              { type: "video", page: "introductions", title: "How to do an introduction", time: "7 min" },
              { type: "article", page: "six-parts", title: "The six parts of an introduction", time: "3 min" },
              { type: "practice", page: "build-the-introduction", title: "Put an introduction together", time: "6 questions" },
              { type: "practice", page: "write-an-introduction", title: "Write your own introduction", time: "Writing" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-introductions", title: "Quiz: introductions", time: "7 questions" }
            ]
          }
        ]
      },
      {
        title: "Points and sources",
        about: "The middle five minutes, where you prove your answer.",
        lessons: [
          {
            title: "Points",
            items: [
              { type: "article", page: "building-a-point", title: "Building a point", time: "2 min" },
              { type: "article", page: "substructure", title: "Substructure", time: "2 min" },
              { type: "practice", page: "pick-the-substructure", title: "Pick the substructure", time: "6 questions" }
            ]
          },
          {
            title: "Sources",
            items: [
              { type: "article", page: "citing-sources", title: "Citing sources out loud", time: "2 min" },
              { type: "practice", page: "fix-the-citation", title: "Fix the citation", time: "5 questions" }
            ]
          },
          {
            title: "Put it together",
            items: [
              { type: "practice", page: "write-a-point", title: "Write a point", time: "Writing" },
              { type: "quiz", page: "quiz-points", title: "Quiz: points and sources", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Conclusions",
        about: "A short one, a long one, and a full speech to show how it all fits.",
        lessons: [
          {
            title: "Short and long",
            items: [
              { type: "video", page: "conclusions", title: "How to end a speech", time: "2 min" },
              { type: "article", page: "short-and-long", title: "The short conclusion and the long one", time: "2 min" },
              { type: "practice", page: "watch-the-clock", title: "Watch the clock", time: "5 questions" },
              { type: "practice", page: "write-a-conclusion", title: "Write both conclusions", time: "Writing" }
            ]
          },
          {
            title: "The whole speech",
            items: [
              { type: "article", page: "full-speech", title: "A full speech, start to finish", time: "6 min" }
            ]
          }
        ]
      },
      {
        title: "The seven voices",
        about: "Seven ways to sound, when to use each one, and how to switch between them.",
        lessons: [
          {
            title: "Meet the voices",
            items: [
              { type: "article", page: "the-seven-voices", title: "The seven voices", time: "3 min" },
              { type: "practice", page: "which-voice", title: "Which voice is it?", time: "7 questions" }
            ]
          },
          {
            title: "Use them in a speech",
            items: [
              { type: "article", page: "switching-voices", title: "Switching voices", time: "3 min" },
              { type: "practice", page: "plan-your-voices", title: "Plan your voices", time: "Writing" },
              { type: "practice", page: "seven-ways", title: "One sentence, seven ways", time: "Out loud" }
            ]
          },
          {
            title: "Check yourself",
            items: [
              { type: "quiz", page: "quiz-voices", title: "Quiz: the seven voices", time: "8 questions" }
            ]
          }
        ]
      },
      {
        title: "Getting better",
        about: "What to read, how to practice, and a place to do it.",
        lessons: [
          {
            title: "How to improve",
            items: [
              { type: "video", page: "five-steps", title: "How to get good at extemp", time: "4 min" },
              { type: "article", page: "what-to-read", title: "What to read", time: "2 min" },
              { type: "article", page: "delivery", title: "Delivery", time: "2 min" }
            ]
          },
          {
            title: "Practice",
            items: [
              { type: "video", page: "go-practice", title: "Go give a speech", time: "1 min" },
              { type: "article", page: "weekly-questions", title: "Weekly questions", time: "2 min" },
              { type: "tool", page: "practice-speech", title: "Practice speech", time: "Tool" }
            ]
          }
        ]
      }
    ]
  }
];

/* Videos play from the video folder. To play one from YouTube instead,
   paste the part of its address after "watch?v=" between the quotes. */
const YOUTUBE = {
  "ld-what-is-ld": "",
  "ld-round-order": "",
  "ld-affirmative-case": "",
  "ld-contentions": "",
  "ld-negative-case": "",
  "ld-what-is-framework": "",
  "ld-util-and-structural-violence": "",
  "ld-arguing-framework": "",
  "ld-cross-examination": "",
  "ld-types-of-response": "",
  "ld-rebuttal-speeches": "",
  "ld-weighing": "",
  "extemp-overview": "",
  "extemp-prep": "",
  "extemp-introductions": "",
  "extemp-conclusions": "",
  "extemp-five-steps": "",
  "extemp-go-practice": ""
};
