const RULE_FORWARDING = 1;

export function parseEmailList(value) {
	const addresses = String(value ?? '')
		.split(/[,，]/)
		.map(address => address.trim().toLowerCase())
		.filter(Boolean);

	return [...new Set(addresses)];
}

export function matchesForwardRule(recipient, ruleType, ruleEmail) {
	if (Number(ruleType) !== RULE_FORWARDING) {
		return true;
	}

	const normalizedRecipient = String(recipient ?? '').trim().toLowerCase();
	return parseEmailList(ruleEmail).includes(normalizedRecipient);
}
