/** @import { PluginOptions } from '../../types.js' */

/** @type {PluginOptions} */
const config = {
	order: ['declarations', 'rules'],
};

test('Should not remove comments in rules if they are only children', () =>
	runTest('rules-with-comments-only', config));

test(`Should not remove first comment in the rule if it's not on separate line (order)`, () =>
	runTest('first-comment-in-the-rule', config));

test('Should not remove last comments in the rule', () => runTest('last-comments', config));

test('Should assign comments before and after nodes correctly (order)', () =>
	runTest('nodes-comments.css', {
		order: ['custom-properties', 'dollar-variables', 'at-variables', 'declarations'],
	}));

test('Should sort by keywords', () =>
	runTest('keywords', {
		order: [
			'custom-properties',
			'dollar-variables',
			'at-variables',
			'declarations',
			'rules',
			'at-rules',
		],
	}));

test('At-rules combination from most specified to least specified', () =>
	runTest('at-rules', {
		order: [
			{
				type: 'at-rule',
				name: 'include',
				parameter: 'media',
				hasBlock: true,
			},
			{
				type: 'at-rule',
				name: 'include',
				parameter: 'media',
			},
			{
				type: 'at-rule',
				name: 'include',
				hasBlock: true,
			},
			{
				type: 'at-rule',
				name: 'include',
			},
			{
				type: 'at-rule',
				hasBlock: true,
			},
			{
				type: 'at-rule',
			},
		],
	}));

test('At-rules mixed combination', () =>
	runTest('at-rules-mixed', {
		order: [
			{
				type: 'at-rule',
				name: 'include',
				hasBlock: true,
			},
			{
				type: 'at-rule',
				name: 'include',
			},
			{
				type: 'at-rule',
				hasBlock: true,
			},
			{
				type: 'at-rule',
				name: 'include',
				parameter: 'media',
			},
			{
				type: 'at-rule',
				name: 'include',
				parameter: 'media',
				hasBlock: true,
			},
		],
	}));

test('Should sort inside nested rules', () =>
	runTest('nested-rule', {
		order: ['custom-properties', 'declarations', 'rules'],
	}));

test('Should sort inside nested at-rules', () =>
	runTest('nested-at-rule', {
		order: ['custom-properties', 'declarations', 'at-rules'],
	}));

test('Should move unspecified nodes to the bottom, except Sass logic', () =>
	runTest('unspecified-nodes', {
		order: ['custom-properties', 'declarations'],
	}));

test('Should preserve indentation', () =>
	runTest('indent', {
		order: ['declarations', 'rules', 'at-rules'],
	}));

groupTest([
	{
		options: {
			order: [
				{
					type: 'rule',
					selector: '^a',
				},
				{
					type: 'rule',
					selector: /^&/,
				},
				{
					type: 'rule',
				},
			],
		},
		cases: [
			{
				description: `doesn't change`,
				fixture: `
					a {
						a {}
						abbr {}
						&:hover {}
						span {}
					}
				`,
				expected: `
					a {
						a {}
						abbr {}
						&:hover {}
						span {}
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					a {
						abbr {}
						a {}
						&:hover {}
						span {}
					}
				`,
				expected: `
					a {
						abbr {}
						a {}
						&:hover {}
						span {}
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					a {
						a {}
						span {}
					}
				`,
				expected: `
					a {
						a {}
						span {}
					}
				`,
			},
			{
				fixture: `
					a {
						a {}
						&:hover {}
						abbr {}
						span {}
					}
				`,
				expected: `
					a {
						a {}
						abbr {}
						&:hover {}
						span {}
					}
				`,
			},
			{
				fixture: `
					a {
						span {}
						&:hover {}
					}
				`,
				expected: `
					a {
						&:hover {}
						span {}
					}
				`,
			},
			{
				fixture: `
					a {
						span {}
						abbr {}
					}
				`,
				expected: `
					a {
						abbr {}
						span {}
					}
				`,
			},
		],
	},
	{
		options: {
			order: [
				{
					type: 'rule',
					selector: /^&/,
				},
				{
					type: 'rule',
					selector: /^&:\w/,
				},
				{
					type: 'rule',
				},
			],
		},
		cases: [
			{
				description: `doesn't change`,
				fixture: `
					a {
						&:hover {}
						& b {}
						b & {}
					}
				`,
				expected: `
					a {
						&:hover {}
						& b {}
						b & {}
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					a {
						& b {}
						&:hover {}
						b & {}
					}
				`,
				expected: `
					a {
						& b {}
						&:hover {}
						b & {}
					}
				`,
			},
			{
				fixture: `
					a {
						& b {}
						b & {}
						&:hover {}
					}
				`,
				expected: `
					a {
						& b {}
						&:hover {}
						b & {}
					}
				`,
			},
			{
				fixture: `
					a {
						&:hover {}
						b & {}
						& b {}
					}
				`,
				expected: `
					a {
						&:hover {}
						& b {}
						b & {}
					}
				`,
			},
		],
	},
	{
		options: {
			order: [
				{
					type: 'rule',
				},
				{
					type: 'rule',
					selector: /^&:\w/,
				},
				{
					type: 'rule',
					selector: /^&/,
				},
			],
		},
		cases: [
			{
				description: `doesn't change`,
				fixture: `
					a {
						b & {}
						&:hover {}
						& b {}
					}
				`,
				expected: `
					a {
						b & {}
						&:hover {}
						& b {}
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					a {
						b & {}
						& b {}
					}
				`,
				expected: `
					a {
						b & {}
						& b {}
					}
				`,
			},
			{
				fixture: `
					a {
						b & {}
						& b {}
						&:hover {}
					}
				`,
				expected: `
					a {
						b & {}
						&:hover {}
						& b {}
					}
				`,
			},
			{
				fixture: `
					a {
						&:hover {}
						b & {}
					}
				`,
				expected: `
					a {
						b & {}
						&:hover {}
					}
				`,
			},
		],
	},
]);

groupTest([
	{
		options: {
			order: [
				{
					type: 'at-rule',
					hasBlock: false,
				},
				'declarations',
			],
		},
		cases: [
			{
				description: `doesn't change`,
				fixture: `
					a {
						@include hello;
						display: none;
						@include hello {
							display: block;
						}
					}
				`,
				expected: `
					a {
						@include hello;
						display: none;
						@include hello {
							display: block;
						}
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					a {
						display: none;
						@include hello {
							display: block;
						}
					}
				`,
				expected: `
					a {
						display: none;
						@include hello {
							display: block;
						}
					}
				`,
			},
			{
				fixture: `
					a {
						display: none;
						@include hello;
					}
				`,
				expected: `
					a {
						@include hello;
						display: none;
					}
				`,
			},
			{
				description: 'should not change in the root',
				fixture: `
					display: none;
					@include hello;
				`,
				expected: `
					display: none;
					@include hello;
				`,
			},
			{
				fixture: `
					a {
						@include hello;
						@include hello {
							display: block;
						}
						display: none;
					}
				`,
				expected: `
					a {
						@include hello;
						@include hello {
							display: block;
						}
						display: none;
					}
				`,
			},
			{
				fixture: `
					a {
						@include hello {
							display: block;
						}
						display: none;
						@include hello;
					}
				`,
				expected: `
					a {
						@include hello {
							display: block;
						}
						@include hello;
						display: none;
					}
				`,
			},
			{
				description: `doesn't change`,
				fixture: `
					@function testFunction($someCase, $value1, $value2) {
						$result: 'default-value';
						@if(typeof($someCase) == number) {
							$result: append($result, '--v1');
						} @else {
							$result: append($result, '--v2');
						}

						@return $result;
					}
				`,
				expected: `
					@function testFunction($someCase, $value1, $value2) {
						$result: 'default-value';
						@if(typeof($someCase) == number) {
							$result: append($result, '--v1');
						} @else {
							$result: append($result, '--v2');
						}

						@return $result;
					}
				`,
			},
			{
				description: `moves orderable mixin, but does not move anything across @if`,
				fixture: `
					div {
						display: block;
						@orderableMixin;

						@if (typeof($someCase) == number) {
							display: none;
						} @else {
							color: blue;
						}
						color: red;
					}
				`,
				expected: `
					div {
						@orderableMixin;
						display: block;

						@if (typeof($someCase) == number) {
							display: none;
						} @else {
							color: blue;
						}
						color: red;
					}
				`,
			},
		],
	},
]);

groupTest([
	{
		options: {
			order: [
				{
					type: 'at-rule',
					name: 'font-face',
					parameter: '.*',
				},
				{
					type: 'at-rule',
					name: 'media',
				},
			],
		},
		cases: [
			{
				description: `parameter pattern doesn't match at-rule without parameter`,
				fixture: `
					a {
						@font-face {}
						@media print {}
					}
				`,
				expected: `
					a {
						@media print {}
						@font-face {}
					}
				`,
			},
		],
	},
]);

test('Should sort by keywords (styled)', () =>
	runTest('keywords.js', {
		order: ['declarations', 'rules', 'at-rules'],
	}));

test('Ignore nodes with template literals (styled)', () =>
	runTest('ignore-template-literals.js', {
		order: ['declarations', 'rules', 'at-rules'],
	}));
