import { setUser } from "../config";
import { dbUser } from "../lib/db/queries/users";
import { readConfig } from "../config";
import { getUser } from "../lib/db/queries/users";
export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;

export type UserCommandHandler = (
  cmdName: string,
  user: dbUser,
  ...args: string[]
) => Promise<void>;

export function middlewareLoggedIn(
  handler: UserCommandHandler,
): CommandHandler {
  return async (cmdName, ...args) => {
    const currentUser = readConfig().currentUserName;
    if (currentUser === undefined) {
      throw new Error("No current user exists!");
    }
    const user = await getUser(currentUser);
    if (!user) {
      throw new Error(`User not found`);
    }
    await handler(cmdName, user, ...args);
  };
}

export type CommandsRegistry = Record<string, CommandHandler>;

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler,
): void {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (!registry[cmdName]) {
    throw new Error("Command not found");
  }
  await registry[cmdName](cmdName, ...args);
}
