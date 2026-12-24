import { isDeclarationData } from './isDeclarationData.js';

/** @import { PropertyData } from '../types.js' */

/**
 * @param {PropertyData} a
 * @param {PropertyData} b
 * @param {Map<string, number>} positions
 * @returns {number}
 */
export function sortDeclarationsAlphabetically(a, b, positions) {
	if (a.unprefixedName === b.unprefixedName) {
		if (isDeclarationData(a) && isDeclarationData(b)) {
			// If first property has no prefix and second property has prefix
			if (!a.hasVendorPrefix && b.hasVendorPrefix) {
				return 1;
			}

			if (a.hasVendorPrefix && !b.hasVendorPrefix) {
				return -1;
			}
		}

		return a.initialIndex - b.initialIndex;
	}

	return (
		/** @type {number} */ (positions.get(a.unprefixedName)) -
		/** @type {number} */ (positions.get(b.unprefixedName))
	);
}
