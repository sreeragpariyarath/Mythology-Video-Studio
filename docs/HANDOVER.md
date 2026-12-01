# Handover to Dheeraj

Written on 2026-12-01. Sreerag hands the project to his brother Dheeraj, who now makes the videos and approves them.

## Start here

1. Double-click **Mythology Studio** on the desktop (or `Studio.bat` in the project folder). Keep its black window open while you work.
2. In the Studio, open **Settings**: add your own Gemini API key (for the voice), and your name and email for GitHub.
3. Open episode 002 to see a finished example, then **Stories → Start a new video**.
4. When stuck, open the project folder in your AI tool and paste the [starting prompt](PROMPTS.md#start-a-session-with-an-assistant). For the details, see [WORKFLOW.md](WORKFLOW.md).

## Switch the accounts

Do these before your first commit or upload. Never share passwords or tokens in a chat or a file.

| Item | State on 2026-12-01 | To do |
|---|---|---|
| GitHub in the terminal (`gh`) | Signed in as the repository owner, `sreeragpariyarath`, in the Windows account used for this work | Sreerag: run `gh auth logout`. Dheeraj: run `gh auth login`. Check whether Git still remembers the old account in Windows Credential Manager |
| Repository access | Under `sreeragpariyarath` | Sreerag: add Dheeraj as a collaborator on GitHub, or transfer the repository |
| Git name and email | Not configured | Set your own with `git config user.name` and `git config user.email`. The repository is public, so consider GitHub's private no-reply email |
| ChatGPT (pictures) | The project holds ChatGPT Plus and Go plans | Agree which account you use |
| Google AI Studio (voice) | Signed in by the previous owner | Use your own sign-in |
| AI coding tool and in-app browser | The previous owner's sign-ins | Sign out the old ones, sign in yours |
| Freesound | Used once for episode 001 | Only if you download sounds |
| YouTube, Instagram | No upload made | Your decision |

## Where things stand

| Item | State |
|---|---|
| Episode 002, पुंडलिक और विठ्ठल | Finished: 15 pictures, voice, sound effects, 66.6 s full-size video. Approved by Sreerag. In `main` ([pull request 2](https://github.com/sreeragpariyarath/Mythology-Video-Studio/pull/2)) |
| Episode 001, पंचवटी की कुटिया | Older code-drawn version; story dropped. Kept for reference and for its bird sound |
| Finished videos | 1 of the 30 wanted before the first upload |
| Backlog | 1 story; room for 100 |
| Rama, Sita, Lakshmana | Rama and Sita have painted sheets; Lakshmana does not ([notes](characters/README.md)) |

## Open items for episode 002

- [ ] Hindi proofreading; listen to महाराष्ट्र, रूठकर, फेंकी, लगे, विठ्ठल, विराजते
- [ ] Check the sources: the chosen telling (Sridhara's *Panduranga-Mahatmya*) is known here only through Wikipedia
- [ ] Check retelling choices and unverified details in [SCRIPT.md](../episodes/002-pundalik-vitthal/SCRIPT.md) and [CHARACTER_PROMPTS.md](../episodes/002-pundalik-vitthal/CHARACTER_PROMPTS.md)
- [ ] Confirm which tool and plan made the pictures; the records say "not confirmed"
- [ ] Check voice terms and platform AI disclosure rules
- [ ] Optional: music, loudness to about -14 LUFS, caption fade fix
- [ ] Back up the video; it is not in git

## Decisions still open

From the [plan](MYTHOLOGY_PLAN.md#open-decisions): monthly budget, final voice option, series name, whether to delete the old informative-video code, second PC.

## Notes from the first two episodes

These record how Sreerag worked; change them to suit you.

- Short answers, simple English, one prompt at a time worked well.
- The assistant reviewed every picture and recommended approve or fix; the owner decided. Pictures were sent in chat or by their path in Downloads.
- Two or three tries per picture were common. Framing (feet too low for captions) was a frequent fix.
- Stills with code camera moves gave a result the owner approved. Local video generation was not reliable enough ([tests](PC_SETUP.md#video-generation-tests)).
- Pick a story you like before making pictures: one approved story was dropped later.
- Not measured: hours, retries and cost per episode. Please record them; the plan needs them.

## Next video

Ask your assistant for a few new story candidates (batches of 10 in the plan), check their sources, pick one, and follow [WORKFLOW.md](WORKFLOW.md). Episode folder: `episodes/003-<name>/`.
