import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
}

export function githubRepoUrl() {
  return process.env.GITHUB_REPO_URL || "https://github.com/shouryatuhar/Reprism";
}
