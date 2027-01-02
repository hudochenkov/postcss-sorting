import { getAlphabeticalPositions } from '../getAlphabeticalPositions.js';

/**
 * @param {string[]} names
 * @returns {string[]}
 */
function getOrder(names) {
	const positions = getAlphabeticalPositions(names);

	return [...positions.keys()].sort(
		(a, b) =>
			/** @type {number} */ (positions.get(a)) - /** @type {number} */ (positions.get(b)),
	);
}

test('properties without shorthands are in alphabetical order', () => {
	expect(getOrder(['z-index', 'color', 'display'])).toEqual(['color', 'display', 'z-index']);
});

test('a longhand, that is alphabetically before its shorthand, goes right after the shorthand', () => {
	expect(getOrder(['place-items', 'left', 'grid-area', 'align-items'])).toEqual([
		'grid-area',
		'left',
		'place-items',
		'align-items',
	]);
});

test('a shorthand goes before its longhand, even if a property is alphabetically between them', () => {
	expect(getOrder(['inset', 'display', 'z-index', 'bottom', 'margin'])).toEqual([
		'display',
		'inset',
		'bottom',
		'margin',
		'z-index',
	]);
});

test('a longhand of a longhand goes after both shorthands', () => {
	expect(getOrder(['margin-bottom', 'color', 'margin-inline'])).toEqual([
		'color',
		'margin-inline',
		'margin-bottom',
	]);
	expect(getOrder(['margin-bottom', 'margin-inline-start', 'margin-inline'])).toEqual([
		'margin-inline',
		'margin-inline-start',
		'margin-bottom',
	]);
});

test('duplicate names get one position', () => {
	expect(getOrder(['left', 'inset', 'left'])).toEqual(['inset', 'left']);
});

test('the order of the input does not matter', () => {
	const names = ['place-items', 'left', 'grid-area', 'align-items', 'inset', 'bottom'];
	const expected = getOrder(names);

	expect(getOrder([...names].reverse())).toEqual(expected);
	expect(getOrder([...names].sort())).toEqual(expected);
});
