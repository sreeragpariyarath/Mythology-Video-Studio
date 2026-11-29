# Stories

`backlog.json` holds up to 100 candidates. 30 finished videos are needed before the first upload.

## Finding candidates

- Batches of 10, spread across states, regions and kinds: devotion, folk tale, temple or place legend, wisdom, nature, heroic.
- Reject a story without a source that a person can open, a repeat, or one that cannot be told respectfully.
- "Lesser known" is a judgement, not a fact. Never claim a story is untold.

Each entry in `stories`:

```json
{
  "id": "kerala-001",
  "region": "Kerala",
  "title": "",
  "kind": "folk",
  "summary": "",
  "sources": [{ "url": "", "type": "book | scholar | temple | news | blog", "checked": false }],
  "uncertain": "",
  "hooks": ["", "", ""],
  "scores": { "fresh": 0, "hook": 0, "sources": 0, "visual": 0, "care": 0 },
  "status": "candidate | picked | scripted | produced | published | rejected"
}
```

Scores run 1-5. `care` is how sensitive the story is; 4 or 5 needs extra review. Only a person sets `checked` and `picked`.

## Hooks (first 3 seconds)

| Hook | Pattern |
|---|---|
| Question | Ask the question the story answers |
| Reveal | Promise one thing the viewer will see, and show it early |
| Other telling | "You may have heard X; this tradition tells Y", only with a source |
| Common mistake | Name a belief the sources correct |
| Origin | Where a custom, place or name comes from, as the tradition tells it |
| To the viewer | Speak to one kind of person in the first few words |

Write three to five and keep the best two. Check each:

1. The first sentence belongs to the title's topic.
2. One promise only, and a specific one.
3. It opens a question without giving away the answer.
4. The thing promised appears within about 20 seconds.
5. No channel introduction.
6. Every claim can be traced to a named source.
7. The story keeps the promise. No exaggeration.

## Script shape (60-90 s)

Hook, then the situation in one or two sentences, one conflict with one idea per shot, a clear payoff that answers the hook, and a calm last line. One request to the viewer at most. Measure our narrator's words per minute; do not assume an English rate.

## After publishing

Look at the single biggest drop in viewer retention and change one thing. A steep drop suggests an unclear jump; a steady fall suggests slow pacing.

## Credit

The hook patterns, checks and retention advice are adapted and rewritten from [youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill), MIT licence, Copyright (c) 2026 Jake Schincariol. No code from it is included. The MIT licence permits use provided its copyright and permission notice accompany copies or substantial portions; see its [LICENSE](https://github.com/Jakeschincariol/youtube-agent-skill/blob/main/LICENSE).
