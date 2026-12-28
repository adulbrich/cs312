function parseTsvLine(line: string): string[] {
	// Canvas rubric TSVs are tab-delimited without quotes.
	return line.split("\t");
}

export function parseRubric(tsvText: string, sourceLabel: string) {
	// IMPORTANT: This parser expects a headerless TSV (no column names row).
	// Each row must follow Canvas rubric export/import ordering:
	//  0: title_or_outcome_id (criterion title)
	//  1: description (optional notes)
	//  2: use_range (true/false)
	//  3+: repeating rating groups (3 columns each):
	//      rating_points_X, rating_title_X, rating_description_X
	//      (additional rating groups may follow)
	const lines = tsvText
		.split("\n")
		.map((l) => l.replace(/\r$/, ""))
		.filter((l) => l.trim().length > 0);

	if (lines.length < 1) {
		throw new Error(`Rubric TSV at ${sourceLabel} has no data rows`);
	}

	const IDX_TITLE = 0;
	const IDX_DESCRIPTION = 1;
	const IDX_FIRST_RATING_POINTS = 3;
	const RATING_GROUP_WIDTH = 3;

	const criteria = lines.map((line) => {
		const cells = parseTsvLine(line);
		const title = (cells[IDX_TITLE] ?? "").trim();
		const description = (cells[IDX_DESCRIPTION] ?? "").trim();

		const ratings: Array<{
			points: number;
			title: string;
			description: string;
		}> = [];

		for (
			let i = IDX_FIRST_RATING_POINTS;
			i < cells.length;
			i += RATING_GROUP_WIDTH
		) {
			const pointsRaw = (cells[i] ?? "").trim();
			const ratingTitle = (cells[i + 1] ?? "").trim();
			const ratingDescription = (cells[i + 2] ?? "").trim();

			// Stop if we hit a completely empty trailing group.
			if (!pointsRaw && !ratingTitle && !ratingDescription) {
				break;
			}

			const pointsParsed = Number(pointsRaw);
			ratings.push({
				points: Number.isFinite(pointsParsed) ? pointsParsed : 0,
				title: ratingTitle,
				description: ratingDescription,
			});
		}

		const maxPoints = ratings.reduce((m, r) => Math.max(m, r.points), 0);

		return {
			title,
			description,
			ratings,
			maxPoints,
		};
	});

	const ratingGroupCount = criteria.reduce(
		(m, c) => Math.max(m, c.ratings.length),
		0,
	);

	const totalPoints = criteria.reduce((sum, c) => sum + c.maxPoints, 0);

	return { criteria, totalPoints, ratingGroupCount };
}
