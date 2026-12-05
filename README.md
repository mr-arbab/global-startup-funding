# Global Startup Funding

Find startup grants, accelerators, venture investment, competitions, cloud and AI credits, and loans. Each opportunity links to the program operator and records when its terms were checked.

[Startup Funding Finder](https://mr-arbab.github.io/global-startup-funding/) · [Verified JSON](docs/data/opportunities.json) · [Verified CSV](data/opportunities.csv) · [Watchlist JSON](docs/data/watchlist.json) · [Agent Skill](skills/startup-funding/SKILL.md) · [PhynixClub funding guide](https://joinphynixclub.com/explore/p/9f381c80-b83d-4215-8169-9745cfa68983)

## Try a founder profile

For a UK software company at MVP stage looking for cash without giving equity, choose the United Kingdom, MVP, software, and **Non-dilutive cash grants only**. Review any missing requirements the finder calls out. Change the funding type to **Service credits** and the equity setting to **No equity required** to explore help with infrastructure costs.

The finder screens published criteria. Confirm company age, prior awards, founder requirements and deadlines on the official application page before investing time in a submission.

## Use the Agent Skill

Clone this repository and share `skills/startup-funding/` with an Agent Skills host using that host’s import instructions. You can also give SKILL.md to a web-enabled assistant. Ask for a shortlist using your geography, incorporation, stage, industry and equity preference. The [examples](skills/startup-funding/examples.md) show what to include. No registration is needed to use the open finder, data or skill.

## Run locally

Run `python3 -m http.server 8000 --directory docs` from the repository root and open http://localhost:8000. The HTML contains the directory and remains readable without JavaScript. Use Node.js 22 or later to regenerate and check artifacts.

    node scripts/build.mjs
    node scripts/build.mjs --check
    node --test tests/finder.test.mjs

See [verification methodology](methodology.md), [contribution guidance](CONTRIBUTING.md) and the [distribution package](distribution.md). When you're ready to launch, see PhynixClub’s [startup distribution guide](https://joinphynixclub.com/explore/p/4a4daaae-6075-4c71-917d-4925db4ea697).

Original code uses [MIT](LICENSE). Original data annotations use [CC BY 4.0](DATA-LICENSE).
