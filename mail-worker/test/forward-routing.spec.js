import { describe, expect, it } from 'vitest';
import { matchesForwardRule, parseEmailList } from '../src/email/forward-routing';

describe('forward routing', () => {
	it('normalizes, trims, and deduplicates configured addresses', () => {
		expect(parseEmailList(' Gmail@Example.com, second@example.com，gmail@example.com ')).toEqual([
			'gmail@example.com',
			'second@example.com'
		]);
	});

	it('matches only configured recipients in rule mode', () => {
		expect(matchesForwardRule('ADMIN@georgezion.com', 1, 'admin@georgezion.com')).toBe(true);
		expect(matchesForwardRule('shop@georgezion.com', 1, 'admin@georgezion.com')).toBe(false);
	});

	it('does not match an empty rule list in rule mode', () => {
		expect(matchesForwardRule('admin@georgezion.com', 1, '')).toBe(false);
	});

	it('allows every recipient in all-forward mode', () => {
		expect(matchesForwardRule('shop@georgezion.com', 0, '')).toBe(true);
	});
});
