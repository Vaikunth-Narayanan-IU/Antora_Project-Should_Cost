import { format, formatDistanceToNowStrict } from "date-fns";

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export const formatPercent = (value: number, maximumFractionDigits = 1) =>
  `${value.toFixed(maximumFractionDigits)}%`;

export const formatCompactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export const formatDateTime = (value: string) => format(new Date(value), "MMM d, yyyy");

export const formatRelative = (value: string) =>
  `${formatDistanceToNowStrict(new Date(value), { addSuffix: true })}`;
