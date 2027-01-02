import { createExpectedPropertiesOrder } from './createExpectedPropertiesOrder.js';
import { beforeDeclaration, afterDeclaration } from '../getComments.js';
import { getAlphabeticalPositions } from './getAlphabeticalPositions.js';
import { getPropertiesOrderData } from './getPropertiesOrderData.js';
import { isCustomProperty } from '../isCustomProperty.js';
import { isAllowedToProcess } from '../isAllowedToProcess.js';
import { isSassLogic } from '../isSassLogic.js';
import { isStandardSyntaxProperty } from '../isStandardSyntaxProperty.js';
import { replaceChildren } from '../replaceChildren.js';
import { sortDeclarations } from './sortDeclarations.js';
import { sortDeclarationsAlphabetically } from './sortDeclarationsAlphabetically.js';
import * as vendor from './vendor.js';

/** @import { ChildNode, Declaration, Root } from 'postcss' */
/**
 * @import {
 * 	ContainerNode,
 * 	DeclarationData,
 * 	ExpectedPropertiesOrder,
 * 	PropertiesOrderOption,
 * 	UnspecifiedPropertiesPositionOption,
 * } from '../types.js'
 */

// Keyed by options array identity, so mutating an options array after its first use is not picked up.
/** @type {WeakMap<string[], ExpectedPropertiesOrder>} */
const expectedOrderCache = new WeakMap();

/**
 * @param {string[]} order
 * @returns {ExpectedPropertiesOrder}
 */
function getExpectedPropertiesOrder(order) {
	let expectedOrder = expectedOrderCache.get(order);

	if (!expectedOrder) {
		expectedOrder = createExpectedPropertiesOrder(order);
		expectedOrderCache.set(order, expectedOrder);
	}

	return expectedOrder;
}

/**
 * @param {ChildNode} childNode
 * @returns {childNode is Declaration}
 */
function isSortableDeclaration(childNode) {
	return (
		childNode.type === 'decl' &&
		isStandardSyntaxProperty(childNode.prop) &&
		!isCustomProperty(childNode.prop)
	);
}

/**
 * @param {string} propName
 * @returns {string}
 */
function getNormalizedPropName(propName) {
	let unprefixedPropName = vendor.unprefixed(propName).toLowerCase();

	// Hack to allow -moz-osx-font-smoothing to be understood
	// just like -webkit-font-smoothing
	if (unprefixedPropName.indexOf('osx-') === 0) {
		return unprefixedPropName.slice(4);
	}

	return unprefixedPropName;
}

/**
 * @param {ChildNode | Root} node
 * @param {{ order: PropertiesOrderOption, unspecifiedPropertiesPosition: UnspecifiedPropertiesPositionOption }} options
 */
export function sortNodeProperties(node, { order, unspecifiedPropertiesPosition }) {
	if (!isAllowedToProcess(node, { ignoreInterpolations: true })) {
		return;
	}

	// isAllowedToProcess guarantees the node has children
	const container = /** @type {ContainerNode} */ (node);
	const siblings = /** @type {ChildNode[]} */ (container.nodes);

	const isAlphabetical = order === 'alphabetical';
	let expectedOrder = isAlphabetical ? null : getExpectedPropertiesOrder(order);
	const hasAlphabeticalOrder =
		isAlphabetical || unspecifiedPropertiesPosition === 'bottomAlphabetical';
	const compareDeclarations = isAlphabetical ? sortDeclarationsAlphabetically : sortDeclarations;

	/**
	 * @param {DeclarationData[]} items
	 */
	function sortItems(items) {
		if (hasAlphabeticalOrder) {
			// Properties without order data are the ones sorted alphabetically
			const alphabeticalItems = items.filter((item) => !item.orderData);
			const positions = getAlphabeticalPositions(
				alphabeticalItems.map((item) => item.unprefixedName),
			);

			alphabeticalItems.forEach((item) => {
				item.alphabeticalIndex = /** @type {number} */ (positions.get(item.unprefixedName));
			});
		}

		items.sort(compareDeclarations);
	}

	/** @type {DeclarationData[]} */
	let declarations = [];
	// Every Sass logic node starts a new group, so nothing is moved across it
	const groups = [declarations];
	/** @type {Map<number, DeclarationData>} */
	const propDataByIndex = new Map();

	container.each((childNode, index) => {
		if (!isSortableDeclaration(childNode)) {
			if (isSassLogic(childNode)) {
				declarations = [];
				groups.push(declarations);
			}

			return;
		}

		let unprefixedPropName = getNormalizedPropName(childNode.prop);
		/** @type {DeclarationData} */
		let propData = {
			name: childNode.prop,
			hasVendorPrefix: vendor.prefix(childNode.prop).length > 0,
			unprefixedName: unprefixedPropName,
			orderData: expectedOrder
				? getPropertiesOrderData(expectedOrder, unprefixedPropName)
				: undefined,
			node: childNode,
			initialIndex: index,
			alphabeticalIndex: 0,
			unspecifiedPropertiesPosition,
			commentsBefore: beforeDeclaration(siblings, index),
			commentsAfter: afterDeclaration(siblings, index),
		};

		propDataByIndex.set(index, propData);
		declarations.push(propData);
	});

	if (isAllowedToProcess(container)) {
		const sortedGroups = groups.map((group) => {
			sortItems(group);

			// Declarations are moved together with their comments
			/** @type {ChildNode[]} */
			let sortedNodes = [];

			group.forEach((item) => {
				sortedNodes.push(...item.commentsBefore, item.node, ...item.commentsAfter);
			});

			return sortedNodes;
		});

		const sortedNodesSet = new Set(sortedGroups.flat());

		/** @type {ChildNode[]} */
		let allRuleNodes = [];
		let sortedNodes = sortedGroups.shift();

		container.each((childNode) => {
			if (!sortedNodesSet.has(childNode)) {
				if (isSassLogic(childNode)) {
					sortedNodes = sortedGroups.shift();
				}

				allRuleNodes.push(childNode);
			} else if (sortedNodes) {
				allRuleNodes.push(...sortedNodes);
				sortedNodes = undefined;
			}
		});

		replaceChildren(container, allRuleNodes);

		return;
	}

	/** @type {ChildNode[]} */
	let allRuleNodes = [];
	/** @type {DeclarationData[]} */
	let currentGroup = [];

	function sortGroup() {
		const originalFirst = currentGroup[0]?.node;

		if (!originalFirst) {
			return;
		}

		const barrierRaws = originalFirst.raws.before;

		sortItems(currentGroup);

		const newFirst = currentGroup[0]?.node;

		if (newFirst && newFirst !== originalFirst) {
			const temp = newFirst.raws.before;

			newFirst.raws.before = barrierRaws;
			originalFirst.raws.before = temp;
		}

		currentGroup.forEach((item) => {
			allRuleNodes.push(item.node);
		});

		currentGroup = [];
	}

	container.each((childNode, index) => {
		const data = propDataByIndex.get(index);

		if (data && childNode.type === 'decl') {
			if (childNode.raws.before && childNode.raws.before.includes('${')) {
				sortGroup();
			}

			currentGroup.push(data);
		} else {
			sortGroup();
			allRuleNodes.push(childNode);
		}
	});

	sortGroup();
	replaceChildren(container, allRuleNodes);
}
