/** @import { DeclarationData } from '../types.js' */

/**
 * @param {DeclarationData} a
 * @param {DeclarationData} b
 * @param {Map<string, number>} positions
 * @returns {number}
 */
export function sortDeclarationsAlphabetically(a, b, positions) {
	if (a.unprefixedName === b.unprefixedName) {
		// If first property has no prefix and second property has prefix
		if (!a.hasVendorPrefix && b.hasVendorPrefix) {
			return 1;
		}

		if (a.hasVendorPrefix && !b.hasVendorPrefix) {
			return -1;
		}

		return a.initialIndex - b.initialIndex;
	}

	return (
		/** @type {number} */ (positions.get(a.unprefixedName)) -
		/** @type {number} */ (positions.get(b.unprefixedName))
	);
}
