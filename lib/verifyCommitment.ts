export async function calculateCommitment(
  roundId: string,
  computerMoveId: string,
  key: string,
  nonce: string,
): Promise<string> {
  const message = `${roundId}:${computerMoveId}:${nonce}`;

  const encoder = new TextEncoder();
  const keyData = encoder.encode(key);
  const messageData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign("HMAC", cryptoKey, messageData);

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyCommitment(
  roundId: string,
  computerMoveId: string,
  key: string,
  nonce: string,
  commitment: string,
): Promise<boolean> {
  const calculatedCommitment = await calculateCommitment(
    roundId,
    computerMoveId,
    key,
    nonce,
  );

  return calculatedCommitment === commitment;
}
