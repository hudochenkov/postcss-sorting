import { isShorthand } from './isShorthand.js';

/** @import { DeclarationData } from '../types.js' */

/**
 * @param {DeclarationData} a
 * @param {DeclarationData} b
 * @returns {number}
 */
export function sortDeclarationsAlphabetically(a, b) {
	if (isShorthand(a.unprefixedName, b.unprefixedName)) {
		return -1;
	}

	if (isShorthand(b.unprefixedName, a.unprefixedName)) {
		return 1;
	}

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

	return a.unprefixedName <= b.unprefixedName ? -1 : 1;
}
