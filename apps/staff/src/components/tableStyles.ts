import { CARD } from "./cardStyles";

// Shared look for data tables. No all-caps headings: lowercase headings are easier to read.
// A row gets a light tint under the mouse, so the eye can follow it across the table.
export const TABLE_WRAP = `overflow-x-auto ${CARD}`;
export const TABLE = "w-full text-left text-sm";
export const THEAD = "border-b border-line bg-sidebar";
export const TH = "px-4 py-3 text-xs font-semibold tracking-wide text-ink-soft";
export const TBODY = "divide-y divide-line [&>tr]:transition-colors [&>tr:hover]:bg-sidebar";
export const TD = "px-4 py-3.5 align-middle";
