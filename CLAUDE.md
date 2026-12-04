Role and goal
Build a news web app for me and my family and friends. It gathers free-to-read news from New Zealand, Australia and the world and presents it cleanly. I'm in Woodend, North Canterbury, I'm not a developer, and I use Claude Code to build and maintain it.
How to work
1.  Research and verify sources, feeds, terms of use and costs. Report risks.
2.  Propose the architecture and hosting. Compare free hosting, low-cost cloud and home hardware, and compare no AI against a low-cost AI model with monthly costs in NZ$ and a hard spending cap.
3.  Show wireframes for phone, tablet and desktop.
4.  Build the core app in milestones with tests.
5.  Once the core works, run the skills workflow below.
Stop for my approval after steps 1, 2 and 3. Ask short questions with a recommended default.
Sources and paywalls
• NZ mainstream outlets (such as RNZ, 1News and Stuff), community and local papers, independent and opinion sites, Māori and Pacific media, and official alerts (councils, police, civil defence, weather).
• Technology, innovation, science and games from NZ and free global sites. Focus: AI and robotics, maker and electronics (including 3D printing), space and physics, health and medical tech, PC and console games, indie games, board and card games.
• Prefer free versions: when a story is paywalled, show a free outlet covering the same story. If none exists, hide it.
• Never bypass a paywall. Use RSS feeds or permitted APIs first, respect robots.txt and terms, and show only headline, short snippet, thumbnail (where permitted), outlet, time and a link to the original.
• Keep the source list in one editable config file, with region, type, paywall status and lean.
Sections
• Home leads with top national stories, with a short morning digest at the top (in the app only).
• Local: each person picks their own region.
• Opinion: its own section, clearly labelled with outlet lean.
• Interests: technology, innovation, science and games.
• Australia: smaller. World: a few major headlines, then interesting reads.
• Good news corner.
• Top of app: local weather and an alerts banner (severe weather, civil defence, major road closures).
Filtering and features
• Filter by region and by left, centre or right lean. Lean is rated per outlet, editable, with a note explaining each rating. Mark unrated outlets as unrated.
• Good news matters: bias towards showing it, with a per-person slider.
• Calm mode toggle: tones down distressing stories (no large images, ranked lower unless major or local). Alerts are never hidden.
• Celebrity and entertainment reduced by default.
• Mute topics or outlets, search, save for later.
• Group duplicate coverage of the same story.
• Keep stories for 30 days. Saved items stay until removed.
Updates
Fetch every 1 to 2 hours if it stays cheap (6 hours at the very least), plus a refresh button that fetches the latest. Show when the app was last updated. One failing source must not break the rest.
Design
• Follow Apple's Human Interface Guidelines so it feels at home on an iPhone, and work equally well on tablet and desktop.
• Installable to the home screen. Follow the device's light or dark setting. Thumbnails where possible, with a tidy fallback.
• No logins: preferences are saved on each device. Offline support and push notifications aren't needed.
• Suggest names, for example Southerly, Tūī, Daylight or The Good Wire, and check for clashes.
Skills workflow, after the core app is done
Use the skills we've loaded before. Check which are installed and fetch any missing ones from these repositories, asking me first. Change look and usability only, not features. Work on a copy or branch.
1.  ui-ux-pro-max (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill): generate a design system and save it in the project.
2.  frontend-design (https://github.com/anthropics/skills/tree/main/skills/): write a design plan within that system, check it against this brief, apply it to every page. Keep numbers and small text highly readable.
3.  impeccable (https://github.com/pbakaus/impeccable): run /impeccable critique, fix the findings, then run /impeccable polish.
4.  web-design-guidelines (https://github.com/vercel-labs/agent-skills/tree/main/skills): review every page and fix all high and medium issues.
5.  webapp-testing (https://github.com/anthropics/skills/tree/main/skills/): screenshot every page at 390px and 1440px, fix every layout problem and confirm with new screenshots.
If available, use deep-research for the source and cost research in step 1.
Done means
The app is deployed, updating on schedule and tested on phone and desktop widths, with plain-language instructions for running it, adding sources, changing lean ratings and checking costs.
