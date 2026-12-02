# Welcome to "Gator" Blog Aggregator!

Gator is a RSS feed aggregator constructed in Typescript.

# It is a CLI tool that you can use to:

- Register your user.
- Add a feed to your user.
- Follow the feed of another user.
- Store posts from a feed.
- Browse contents (title, description, url) of two or more stored posts.

# How to set up on your machine:

- Clone this repository: "git clone [-link-](https://github.com/PatruAndreiTudor/Blog-Aggregator)"

- NVM (Node Version Manager): install "nvm" and run "nvm use".

- Use "npm install" to install dependencies.

- Install PostgreSQL:
  "brew install postgresql@16"(macOS),
  "sudo apt update" "sudo apt install postgresql postgresql-contrib" (Linux / WSL)

- Update postgres password with "sudo passwd postgres"

- Start server with:
  "brew service start postgresql@16" (macOS)
  "sudo service postgresql start" (Linux / WSL)

- Connect to the server:
  "psql postgres" (macOS)
  "sudo -u postgres psql (Linux / WSL)

- Create the "gator" database: "CREATE DATABASE gator;"

- Connect to the new database: "\c gator"

- Migrate the tables in the "migrations" directory with: "npx drizzle-kit migrate

- Create the config module ".gatorconfig.json" in the root of your user directory:
  "{"db_url":"postgres://postgres:postgres@localhost:5432/gator?sslmode=disable","current_user_name":"name"}"

# Start up the aggregator:

- Use "npm run start <argument>" where argument is one of the commands

- In order for the commands to work you first have to <register> an account.

- If you are not the only user you have to <login> into your account to access your personal feed.

# List of commands and how they are used:

- <register -name-> Register an user.

- <login -name-> Login into an existing user.

- <users> List all existing users.

- <reset> Wipe all the users and their respective feeds (that means it also clears the database since no feed can be without an owner).

- <addfeed -name of feed- -url of feed-> Add a feed to your personal list of followed feeds.

- <feed> For each user in the database, list their respective feeds that they follow

- <follow -url of feed-> Follow a feed already in the database (another user already added it to their feed).

- <following> List all the feeds the current logged in user has.

- <unfollow -url of feed-> Unfollow the chosen feed.

- <agg -time-> Fetch RSS feeds, parse, print and store them every -time- interval. Time can be written in: seconds "10s", minutes "2m" and hours "3h". Do not set the time interval too short as not to overload the server with requests.

- <browse -number-> list -number- posts (default is 2 posts) that were fetched with <agg>.
