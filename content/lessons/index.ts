/**
 * The list of lesson files the app loads.
 *
 * Why import each file instead of reading the folder at runtime? Imports are bundled by
 * Next.js, so they always work on Vercel (a runtime `fs.readdir` can miss files that the
 * deploy didn't include). A test checks that every .json file in this folder is listed here,
 * so forgetting to add a new lesson is caught automatically.
 */
import cssColors from "./css/css-01-colors.json";
import htmlFirstPage from "./html/html-01-first-page.json";
import jsFunctions from "./js/js-01-functions.json";

// `unknown` on purpose: the data is only trusted after Zod has checked it in the loader.
export const rawLessons: unknown[] = [htmlFirstPage, cssColors, jsFunctions];
