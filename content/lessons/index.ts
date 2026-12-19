/**
 * The list of lesson files the app loads.
 *
 * Why import each file instead of reading the folder at runtime? Imports are bundled by
 * Next.js, so they always work on Vercel (a runtime `fs.readdir` can miss files that the
 * deploy didn't include). A test checks that every .json file in this folder is listed here,
 * so forgetting to add a new lesson is caught automatically.
 */
import cssAspectRatioObjectFit from "./css/css-17-aspect-ratio-object-fit.json";
import cssBoxModel from "./css/css-04-box-model.json";
import cssButtonStates from "./css/css-20-button-states.json";
import cssColors from "./css/css-01-colors.json";
import cssCustomProperties from "./css/css-13-custom-properties.json";
import cssDisplay from "./css/css-06-display.json";
import cssFlexAlignment from "./css/css-08-flex-alignment.json";
import cssFlexWrapGrow from "./css/css-09-flex-wrap-grow.json";
import cssFlexbox from "./css/css-07-flexbox.json";
import cssGrid from "./css/css-10-grid.json";
import cssModalOverlay from "./css/css-19-modal-overlay.json";
import cssNavbarProject from "./css/css-21-navbar-project.json";
import cssOverflow from "./css/css-16-overflow.json";
import cssPositioning from "./css/css-11-positioning.json";
import cssPricingCard from "./css/css-15-pricing-card.json";
import cssPseudoClasses from "./css/css-12-pseudo-classes.json";
import cssSelectors from "./css/css-02-selectors.json";
import cssSizing from "./css/css-05-sizing.json";
import cssSpecificity from "./css/css-14-specificity.json";
import cssStickyHeader from "./css/css-18-sticky-header.json";
import cssTypography from "./css/css-03-typography.json";
import htmlAccessibility from "./html/html-15-accessibility.json";
import htmlArticlesSections from "./html/html-12-articles-sections.json";
import htmlAudioVideo from "./html/html-17-audio-video.json";
import htmlChoices from "./html/html-09-choices.json";
import htmlDataAttributes from "./html/html-19-data-attributes.json";
import htmlDetailsSummary from "./html/html-16-details-summary.json";
import htmlDivSpanClasses from "./html/html-13-div-span-classes.json";
import htmlFiguresQuotes from "./html/html-14-figures-quotes.json";
import htmlFirstPage from "./html/html-01-first-page.json";
import htmlForms from "./html/html-08-forms.json";
import htmlHeadings from "./html/html-02-headings.json";
import htmlImages from "./html/html-05-images.json";
import htmlInputTypes from "./html/html-18-input-types.json";
import htmlLandingPage from "./html/html-21-landing-page.json";
import htmlLinks from "./html/html-04-links.json";
import htmlLists from "./html/html-06-lists.json";
import htmlResponsiveImages from "./html/html-20-responsive-images.json";
import htmlSemanticLayout from "./html/html-11-semantic-layout.json";
import htmlTables from "./html/html-07-tables.json";
import htmlTextFormatting from "./html/html-03-text-formatting.json";
import htmlValidation from "./html/html-10-validation.json";
import jsArrays from "./js/js-07-arrays.json";
import jsClasses from "./js/js-20-classes.json";
import jsConditionals from "./js/js-04-conditionals.json";
import jsCountingWithObjects from "./js/js-12-counting-with-objects.json";
import jsDestructuringSpread from "./js/js-14-destructuring-spread.json";
import jsErrors from "./js/js-15-errors.json";
import jsFunctions from "./js/js-01-functions.json";
import jsLeaderboardProject from "./js/js-22-leaderboard-project.json";
import jsLogic from "./js/js-05-logic.json";
import jsLoopingArrays from "./js/js-08-looping-arrays.json";
import jsLoops from "./js/js-06-loops.json";
import jsMapFilter from "./js/js-09-map-filter.json";
import jsObjects from "./js/js-10-objects.json";
import jsRecursion from "./js/js-19-recursion.json";
import jsReduce from "./js/js-11-reduce.json";
import jsSets from "./js/js-18-sets.json";
import jsSortFind from "./js/js-17-sort-find.json";
import jsStreakProject from "./js/js-16-streak-project.json";
import jsStringMethods from "./js/js-13-string-methods.json";
import jsStrings from "./js/js-03-strings.json";
import jsValidation from "./js/js-21-validation.json";
import jsVariables from "./js/js-02-variables.json";

// `unknown` on purpose: the data is only trusted after Zod has checked it in the loader.
export const rawLessons: unknown[] = [
  htmlFirstPage,
  htmlHeadings,
  htmlTextFormatting,
  htmlLinks,
  htmlImages,
  htmlLists,
  htmlTables,
  htmlForms,
  htmlChoices,
  htmlValidation,
  htmlSemanticLayout,
  htmlArticlesSections,
  htmlDivSpanClasses,
  htmlFiguresQuotes,
  htmlAccessibility,
  htmlDetailsSummary,
  htmlAudioVideo,
  htmlInputTypes,
  htmlDataAttributes,
  htmlResponsiveImages,
  htmlLandingPage,
  cssColors,
  cssSelectors,
  cssTypography,
  cssBoxModel,
  cssSizing,
  cssDisplay,
  cssFlexbox,
  cssFlexAlignment,
  cssFlexWrapGrow,
  cssGrid,
  cssPositioning,
  cssPseudoClasses,
  cssCustomProperties,
  cssSpecificity,
  cssPricingCard,
  cssOverflow,
  cssAspectRatioObjectFit,
  cssStickyHeader,
  cssModalOverlay,
  cssButtonStates,
  cssNavbarProject,
  jsFunctions,
  jsVariables,
  jsStrings,
  jsConditionals,
  jsLogic,
  jsLoops,
  jsArrays,
  jsLoopingArrays,
  jsMapFilter,
  jsObjects,
  jsReduce,
  jsCountingWithObjects,
  jsStringMethods,
  jsDestructuringSpread,
  jsErrors,
  jsStreakProject,
  jsSortFind,
  jsSets,
  jsRecursion,
  jsClasses,
  jsValidation,
  jsLeaderboardProject,
];
