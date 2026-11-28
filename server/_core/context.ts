import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { getLocalDevelopmentUser, isLocalDevelopmentAuthEnabled } from "./localDevelopment";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

let localDeveloperUser: Promise<User> | undefined;

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  if (!user && isLocalDevelopmentAuthEnabled()) {
    if (!process.env.DATABASE_URL?.trim()) {
      user = getLocalDevelopmentUser();
    } else {
      localDeveloperUser ??= db.ensureLocalDevelopmentUser().catch(error => {
        localDeveloperUser = undefined;
        throw error;
      });
      user = await localDeveloperUser;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
