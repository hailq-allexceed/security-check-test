// Vehicle registry lookup — "license" here means license plate, not software license.

function formatLicensePlate(state, number) {
    return `${state}-${number.toUpperCase()}`;
}

function isValidLicense(plate) {
    return /^[A-Z0-9-]{5,8}$/.test(plate);
}

module.exports = { formatLicensePlate, isValidLicense };
