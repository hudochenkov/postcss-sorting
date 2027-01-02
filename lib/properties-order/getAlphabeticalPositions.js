import { isShorthand } from './isShorthand.js';
import { shorthandData } from './shorthandData.js';

/**
 * Every property is placed alphabetically, but not before its shorthands. Comparing two properties
 * at a time isn't enough for that: `bottom` < `display` < `inset`, but `inset` goes before `bottom`.
 *
 * @param {string[]} propertyNames Unprefixed property names. Duplicates are allowed.
 * @returns {Map<string, number>} Position of every name.
 */
export function getAlphabeticalPositions(propertyNames) {
	const names = [...new Set(propertyNames)].sort();
	const shorthands = names.filter((name) => shorthandData[name]);
	/** @type {Map<string, number>} */
	const positions = new Map();

	while (names.length) {
		const readyIndex = names.findIndex(
			(name) =>
				!shorthands.some(
					(shorthand) => !positions.has(shorthand) && isShorthand(shorthand, name),
				),
		);
		// No name is ready only if shorthand data has a cycle. Then the alphabetically first one is taken
		const nextIndex = readyIndex === -1 ? 0 : readyIndex;
		const [nextName] = names.splice(nextIndex, 1);

		positions.set(/** @type {string} */ (nextName), positions.size);
	}

	return positions;
}
