import { isShorthand } from './isShorthand.js';
import { shorthandData } from './shorthandData.js';

/** @import { DeclarationData } from '../types.js' */

/**
 * Every property is placed alphabetically, but not before its shorthands. Comparing two properties
 * at a time isn't enough for that: `bottom` < `display` < `inset`, but `inset` goes before `bottom`.
 *
 * @param {DeclarationData[]} declarations
 * @returns {Map<string, number>}
 */
export function getAlphabeticalPositions(declarations) {
	const names = [...new Set(declarations.map((item) => item.unprefixedName))].sort();
	const shorthands = names.filter((name) => shorthandData[name]);
	/** @type {Map<string, number>} */
	const positions = new Map();

	while (names.length) {
		const nextIndex = names.findIndex(
			(name) =>
				!shorthands.some(
					(shorthand) => !positions.has(shorthand) && isShorthand(shorthand, name),
				),
		);
		const [nextName] = names.splice(nextIndex, 1);

		positions.set(/** @type {string} */ (nextName), positions.size);
	}

	return positions;
}
