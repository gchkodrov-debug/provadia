// House free-route qualification (GC-06) for the #501 road.
// Zero cost for this exact identity was verified live against OpenRouter's
// public models endpoint on 2026-12-10 (pricing prompt=0, completion=0) and
// is stated by a signed, expiring record — never by a catalogue claim.
// Qualifier: provadia-house-qualifier. Expires 2027-01-10T00:41:29.044Z.
// Re-qualification is a house operation; on expiry the route fails closed.
export const HOUSE_ELIGIBILITY = Object.freeze({
  publicJwk: Object.freeze({"key_ops":["verify"],"ext":true,"alg":"Ed25519","kty":"OKP","crv":"Ed25519","x":"kfYFkUH3NpWv2xU6KadxEHk-r-LEys8131c_x3bYOb0"}),
  records: Object.freeze([Object.freeze({
  "providerId": "openrouter",
  "routeId": "free-router",
  "model": "openrouter/free",
  "zeroCost": true,
  "qualifiedAt": "2026-12-11T00:40:29.044Z",
  "expiresAt": "2027-01-10T00:41:29.044Z",
  "qualifierId": "provadia-house-qualifier",
  "signature": "Xy8_OAE97wvyyV--XkhXaQ-ybRD2J9pm15K5wbu-Y4P5F-uJmZ7CO0qjMEabdwfUIUqZjWfQ0bTXcExk-tJsBA"
})]),
});
