import "server-only";

import { notFound } from "next/navigation";

import { NotFoundError } from "@turnover/core/lib/errors";

export const orNotFound = async <Value>(promise: Promise<Value>) => {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
};
