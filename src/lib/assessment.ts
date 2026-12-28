import type { CollectionEntry } from "astro:content";
import { z } from "astro/zod";
import { parseRubric } from "./rubric";

// The assessment header under each lab, assignment and activity title.
// Frontmatter picks a key; the text students read is written once, here.

const AI = {
	encouraged: "Encouraged; disclosure required",
	"questions-only": "Questions only",
	allowed: "Allowed",
	"not-applicable": "Not applicable: in person",
} as const;

const COLLABORATION = {
	individual: "Individual",
	pairs:
		"Pairs allowed; each student submits individually and names their partner",
	groups: "Groups",
} as const;

const SUBMISSION = {
	"paper-in-lab": "On paper, during lab only",
	"pdf-and-video": "PDF and video on Canvas",
	"in-class": "In class",
	"ta-check-lab-2": "TA check at the start of Lab 2",
	"book-then-attend": "Two steps: book, then attend",
} as const;

const GRADING = {
	points: "Points",
	completeness: "Graded for completeness",
	"complete-or-incomplete": "Complete or incomplete",
} as const;

const keysOf = <T extends Record<string, string>>(labels: T) =>
	z.enum(Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]]);

/** Per-page overrides. `false` marks a page that is not itself assessed. */
export const assessmentSchema = z
	.union([
		z.literal(false),
		// Strict, so a misspelled key fails the build instead of silently
		// showing the folder default.
		z.strictObject({
			ai: keysOf(AI).optional(),
			collaboration: keysOf(COLLABORATION).optional(),
			submission: keysOf(SUBMISSION).optional(),
			grading: keysOf(GRADING).optional(),
			points: z.number().int().positive().optional(),
		}),
	])
	.optional();

type Defaults = {
	category: string;
	ai: keyof typeof AI;
	collaboration: keyof typeof COLLABORATION;
	submission: keyof typeof SUBMISSION;
	grading: keyof typeof GRADING;
};

const FOLDER_DEFAULTS: Record<string, Defaults> = {
	labs: {
		category: "Labs",
		ai: "questions-only",
		collaboration: "pairs",
		submission: "paper-in-lab",
		grading: "points",
	},
	assignments: {
		category: "Assignments",
		ai: "encouraged",
		collaboration: "individual",
		submission: "pdf-and-video",
		grading: "points",
	},
	activities: {
		category: "Quizzes and Participation",
		ai: "allowed",
		collaboration: "individual",
		submission: "in-class",
		grading: "completeness",
	},
};

/**
 * Merges a page's overrides over its folder's defaults. Returns undefined for
 * pages without a header, and throws (failing the build) on a contradiction.
 *
 * @param rubrics rubric TSV contents, keyed by file name
 */
export function resolveAssessment(
	{ id, data, body }: Pick<CollectionEntry<"docs">, "id" | "data" | "body">,
	rubrics: Record<string, string>,
) {
	const { assessment } = data;
	if (assessment === false) return undefined;

	const defaults = FOLDER_DEFAULTS[id.split("/")[0] ?? ""];
	if (!defaults) {
		if (assessment) {
			throw new Error(`${id}: "assessment" has no effect in this folder`);
		}
		return undefined;
	}

	const { points, ...overrides } = assessment ?? {};
	const rules = { ...defaults, ...overrides };

	let grading: string = GRADING[rules.grading];
	if (rules.grading === "points") {
		grading = `${resolvePoints(id, body, points, rubrics)} points`;
	} else if (points !== undefined) {
		throw new Error(`${id}: "points" conflicts with grading: ${rules.grading}`);
	}

	return {
		ai: AI[rules.ai],
		linkAiPolicy: rules.ai !== "not-applicable",
		collaboration: COLLABORATION[rules.collaboration],
		grading: `${grading}, ${rules.category}`,
		submission: SUBMISSION[rules.submission],
		// Sign-off and make-up rules only make sense for work done in a lab session.
		inLab: rules.submission === "paper-in-lab",
	};
}

function resolvePoints(
	id: string,
	body: string | undefined,
	points: number | undefined,
	rubrics: Record<string, string>,
): number {
	// Read the rubric from the page's own import, so the header totals the same
	// file as the page's RubricTable.
	const file = body?.match(/canvas\/assignments\/([\w-]+\.tsv)\?raw/)?.[1];

	if (!file) {
		if (points === undefined) {
			throw new Error(
				`${id}: import a rubric TSV or set "assessment.points" in frontmatter`,
			);
		}
		return points;
	}
	if (points !== undefined) {
		throw new Error(`${id}: remove "points"; they are summed from ${file}`);
	}
	const tsv = rubrics[file];
	if (tsv === undefined) {
		throw new Error(`${id}: canvas/assignments/${file} not found`);
	}
	return parseRubric(tsv, file).totalPoints;
}
