import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const sortByLabel = <T extends string>(value: T[]) => [...value].sort((left, right) => left.localeCompare(right));
