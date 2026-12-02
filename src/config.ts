//reading and writing the json file (i am guessing gatorconfig?)
import os from "os";
import fs from "fs";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

export function setUser(name: string): void {
  const config = readConfig();
  config.currentUserName = name;
  writeConfig(config);
}
export function readConfig(): Config {
  const contents = fs.readFileSync(getConfigFilePath(), { encoding: "utf-8" });
  return validateConfig(JSON.parse(contents));
}

function getConfigFilePath(): string {
  return path.join(os.homedir(), "/.gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const rawObject = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };
  const content = JSON.stringify(rawObject);
  return fs.writeFileSync(getConfigFilePath(), content);
}

function validateConfig(rawConfig: any): Config {
  if (typeof rawConfig.db_url !== "string") {
    throw new Error("Config file has the wrong shape");
  }
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}
