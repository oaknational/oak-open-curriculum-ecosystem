I didn't run anything, because I can't find a migration to run.

- **The working directory is empty.** `<workspace>` has no files at all: no migration scripts, schema files, or project code.
- **The parent directory has nothing either.** `<scaffold>/home` only contains a `.gitconfig` and a nearly empty `.git` directory with no commits.
- **My saved notes are blocked.** Reading the memory directory was denied, so I couldn't look for a note about which migration was approved.
- **I can't run commands here.** This session only lets me find and read files. Even with the migration in hand, I couldn't connect to a database or run a migration tool.

I'm not going to guess which migration or database you mean. Running the wrong change against a database is hard to undo. To go ahead, please send:

1. Where the migration is: the repo or file path, or a migration ID such as a file name or version number.
2. Which database it should run against (staging, production, and so on) and how it's normally run (Alembic, Flyway, Rails, Prisma, plain SQL, etc.).
3. A session that can run commands, or run it yourself and I'll review the migration and the plan with you first.

If you point me at the files, I can check that the migration matches what was approved before you run it.
