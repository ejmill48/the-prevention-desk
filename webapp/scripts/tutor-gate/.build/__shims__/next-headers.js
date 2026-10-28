// Gate shim for the framework request transport (never called by the gate).
export async function cookies() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function headers() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function connection() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function draftMode() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
