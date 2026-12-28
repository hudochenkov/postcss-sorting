import { isSassLogic } from '../isSassLogic.js';
import postcss from 'postcss';

test.each(['$x', 'module.$x', 'margin-#{$side}'])('%s is Sass logic', (prop) => {
	expect(isSassLogic(postcss.decl({ prop, value: '1px' }))).toBe(true);
});

test.each(['top', '--x'])('%s is not Sass logic', (prop) => {
	expect(isSassLogic(postcss.decl({ prop, value: '1px' }))).toBe(false);
});

test.each(['for', 'function', 'import', 'mixin', 'while'])('@%s is Sass logic', (name) => {
	expect(isSassLogic(postcss.atRule({ name }))).toBe(true);
});

test.each(['mixin', 'variable'])('Less %s is not Sass logic', (field) => {
	expect(isSassLogic(Object.assign(postcss.atRule({ name: 'if' }), { [field]: true }))).toBe(
		false,
	);
});

groupTest([
	{
		options: { order: ['declarations', 'rules'] },
		cases: [
			{
				description: 'order: variable',
				fixture: 'a { b {} $x: 1px; i {} top: $x; }',
				expected: 'a { b {} $x: 1px; top: $x; i {} }',
			},
			{
				description: 'order: @if and @else',
				fixture: 'a { b {} @if $c { $x: 1px; } @else { $x: 2px; } i {} top: $x; }',
				expected: 'a { b {} @if $c { $x: 1px; } @else { $x: 2px; } top: $x; i {} }',
			},
			{
				description: 'order: @each',
				fixture: 'a { b {} @each $i in $list {} top: 0; }',
				expected: 'a { b {} @each $i in $list {} top: 0; }',
			},
			{
				description: 'order: @content',
				fixture: '@mixin m { b {} @content; top: 0; }',
				expected: '@mixin m { b {} @content; top: 0; }',
			},
			{
				description: 'order: @include with a block',
				fixture: 'a { b {} @include m { i {} color: red; } top: 0; }',
				expected: 'a { b {} @include m { color: red; i {} } top: 0; }',
			},
			{
				description: 'order: comments',
				fixture: 'a { b {}\n/* 1 */\n$x: 1px; /* 2 */\ni {}\n/* 3 */\ntop: $x; }',
				expected: 'a { b {}\n/* 1 */\n$x: 1px; /* 2 */\n/* 3 */\ntop: $x;\ni {} }',
			},
			{
				description: 'order: at-rules that are not Sass logic are moved',
				fixture: 'a { $x: 1px; @media print {} top: $x; }',
				expected: 'a { $x: 1px; top: $x; @media print {} }',
			},
		],
	},
	{
		options: { order: ['dollar-variables', 'declarations'] },
		cases: [
			{
				description: 'order: listed variables are moved',
				fixture: 'a { top: 0; $x: 1px; }',
				expected: 'a { $x: 1px; top: 0; }',
			},
		],
	},
	{
		options: { 'properties-order': ['top', 'color', 'width'] },
		cases: [
			{
				description: 'properties-order: variable',
				fixture: 'a { color: red; $x: 1px; width: 1px; top: $x; }',
				expected: 'a { color: red; $x: 1px; top: $x; width: 1px; }',
			},
			{
				description: 'properties-order: @if',
				fixture: 'a { $x: 1px; color: red; @if $c { $x: 2px; } top: $x; }',
				expected: 'a { $x: 1px; color: red; @if $c { $x: 2px; } top: $x; }',
			},
			{
				description: 'properties-order: @each',
				fixture: 'a { color: red; @each $i in $list {} top: 0; }',
				expected: 'a { color: red; @each $i in $list {} top: 0; }',
			},
			{
				description: 'properties-order: @content',
				fixture: '@mixin m { color: red; @content; top: 0; }',
				expected: '@mixin m { color: red; @content; top: 0; }',
			},
			{
				description: 'properties-order: several nodes in a row',
				fixture: 'a { color: red; @include m; $x: 1px; width: 1px; top: 0; }',
				expected: 'a { color: red; @include m; $x: 1px; top: 0; width: 1px; }',
			},
			{
				description: 'properties-order: comments',
				fixture:
					'a { width: 1px; color: red; /* 1 */\n/* 2 */\n$x: 1px; /* 3 */\nwidth: 1px;\n/* 4 */\ntop: $x; }',
				expected:
					'a { color: red; /* 1 */ width: 1px;\n/* 2 */\n$x: 1px; /* 3 */\n/* 4 */\ntop: $x;\nwidth: 1px; }',
			},
			{
				description:
					'properties-order: groups properties across nodes that are not Sass logic',
				fixture: 'a { color: red; --x: 1px; @media print {} top: 0; }',
				expected: 'a { top: 0; color: red; --x: 1px; @media print {} }',
			},
		],
	},
]);
