# Your first customization

The [README contains the complete copy-and-paste prompt](../README.md#customize-the-app-with-your-own-changes), ready to use without opening the app. Paste it unchanged into Microsoft 365 Copilot or another assistant and press Enter. You can start without knowing what feature to ask for. The assistant is instructed to ask about your classroom one question at a time, help you discover the requirements, and confirm the change before implementing it.

Keep one downloaded app unchanged as a backup. Work with fictional students. Never share your real `.classroom.json` file with an AI or public repository.

The handover can guide either route:

1. **Your existing assistant.** Give it the repository link. If it cannot read the files, it should explain exactly which source files to download and provide. It may return edited code or a downloadable artifact; whether it can do so depends on its actual tools and your school settings. A preview inside Copilot is not proof of a working offline app.
2. **A coding tool, if needed.** GitHub Copilot can work with repositories/local folders. Microsoft 365 Copilot and GitHub Copilot are separate products; do not assume a school license grants both. Verified teachers may qualify for GitHub Education benefits. Check current instructions at https://docs.github.com/en/education/about-github-education/github-education-for-teachers/about-github-education-for-teachers . No paid upgrade is required to use Tablemates.

The first task can be small: a classroom title, a different table colour, or an extra landmark. The assistant should explain how to preserve your working version, make the change, and try it with fake data. If it cannot run tests, it must say so and guide you through checks. The finished result should include an offline file you can open, not just a screenshot or an online-only preview.

If you are already comfortable coding, start with README.md and AGENTS.md. Keep the code modular and the distributed artifact self-contained. Share improvements from your own branch; never commit real classroom data.
