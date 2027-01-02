import { isCustomProperty } from './isCustomProperty.js';
import { isStandardSyntaxProperty } from './isStandardSyntaxProperty.js';

/** @import { ChildNode } from 'postcss' */

const atRules = [
	'content',
	'each',
	'else',
	'for',
	'function',
	'if',
	'import',
	'include',
	'mixin',
	'while',
];

/**
 * Variables, properties with interpolation, and at-rules, whose result depends on their place
 *
 * @param {ChildNode} node
 * @returns {boolean}
 */
export function isSassLogic(node) {
	if (node.type === 'decl') {
		return !isStandardSyntaxProperty(node.prop) && !isCustomProperty(node.prop);
	}

	// postcss-less parses `.if();` and `@if: 1px;` as at-rules too
	const isLess = 'mixin' in node || 'variable' in node;

	return node.type === 'atrule' && !isLess && atRules.includes(node.name);
}
