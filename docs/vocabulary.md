# Vocabulary practice

Read this before changing `js/practice.js`, `js/practice-games.js` or the review schedule in `js/vocabulary.js`. After a change, run `node design-vocabulary/checks/practice.check.js`.

*Today's practice* on the Words tab (design in `design-vocabulary/DESIGN.md`) replaces the old flashcards and the AI *Train vocabulary*. No AI, except the top level (*Use it*, since 2026-12-12). Each saved word's level is its review box in `toefl_srs` (0–5):

| Box | Task (level bar step) |
|---|---|
| 0 | English word → choose the Russian from 4 (Recognise) |
| 1 | Russian → choose the English word from 4 (Recall) |
| 2 | hear the word → choose the Russian from 4 (Listen; shows the word if the device can't speak, or with "Can't listen now?") |
| 3 | type the word into its example sentence, Russian as a hint (Type); no example with the word → type the English for the Russian |
| 4, 5 | write your own sentence with the word; the AI checks it (Use it: `prUse` in `js/practice.js`, Worker task `sentence`). The app first checks the sentence has the word or a form of it and 4+ words (`prSentOk`). If the AI can't answer (no connection, daily limit) or the student taps *Type the word instead*, the word is typed (level 3 task). A missed word's second try at the end is typed too |

- The app checks every answer and saves it at once (`srSet`). Right: up one box, next review in 1, 2, 4, 8 or 16 days. Wrong (or *I don't know*): down one box, due tomorrow. Box 5 = Learned.
- Wrong options come from the other saved words, then the Academic list; same part of speech first; never two options that share a meaning. If there is no wrong option, the word is typed instead.
- Typing ignores capitals, extra spaces and the kind of apostrophe. Typing the right word in another form gets one free retry.
- A missed word comes back once at the end (no change). Up to 20 words (`SRMAX`); with nothing due, *Practise early* (10 words; mistakes drop a level, right answers don't raise it). Finishing counts for the streak (`skMark("v")`). The tabs are hidden while `#prx` is on screen.
- Speech on iPhone must start inside a tap, so `sayWord` for a listening card is called in the tap that opens it.
- **Exercise library** (Words tab → *More practice*), built one exercise at a time. *Match pairs* (`matchPairs`): up to 3 rounds of 5 saved words (due and low levels first, never two words sharing a meaning in a round). A wrong match moves that English word down one level, due tomorrow, once per word per game; right matches don't raise levels. *Fill the gap* (`fillGap`): up to 2 rounds of 5 sentences (the word's example, else an Academic list example for it) and a word bank with the needed form; same level rule as Match pairs. *Hear and choose* (`hearChoose`): up to 10 words; hear one and tap it among 4 similar spellings (never a form of the same word); same level rule. *Dictation* (`dictation`): up to 10 words; hear one and type it (`dcCheck`: capitals, spaces and apostrophes don't matter; another form of the word gets one free retry); the Russian meaning is behind *Show the meaning* (no penalty); a wrong answer shows the word with the missed letters marked (`dcDiff`); same level rule. *Build a sentence* (`buildSentence`): up to 5 sentences of 4–14 words (the word's own example, else an Academic list example for it); tap the shuffled words in order (tap a placed word to take it back); the end mark (. ? !) stays in place and commas stay on their word; one *Check*; same level rule.
