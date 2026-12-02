import { setUser } from "./config";
import { Config } from "./config";
import { readConfig } from "./config";
import { CommandsRegistry, middlewareLoggedIn } from "./commands/commands";
import {
  handlerAddFeed,
  handlerAgg,
  handlerFeeds,
  handlerGetUsers,
  handlerLogin,
  handlerReset,
  handlerFollow,
  handlerFollowing,
  handlerUnfollow,
  handlerBrowse,
} from "./commands/users"; //----------------------
import { registerCommand } from "./commands/commands";
import { argv, exitCode } from "node:process";
import { runCommand } from "./commands/commands";
import { handlerRegister } from "./commands/users";
import { register } from "node:module";

async function main() {
  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerGetUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "feeds", handlerFeeds);
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error("Error: No command inputted");
    process.exit(1);
  }
  try {
    await runCommand(registry, args[0], ...args.slice(1));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
  //console.log(readConfig());
  process.exit(0);
}

main();
