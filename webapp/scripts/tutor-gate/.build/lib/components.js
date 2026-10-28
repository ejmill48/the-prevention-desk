export const COMPONENT_SPECS = {
    "emt-shirt-tee": {
        amountCents: 2999,
        garmentLabel: "EMT-1 EMT STUDENT tee",
        grantingSlugs: ["emt-material-tee-bundle", "emt-full-boat-bundle"],
    },
    "emt-shirt-crew": {
        amountCents: 3999,
        garmentLabel: "EMT-1 EMT STUDENT crewneck",
        grantingSlugs: ["emt-material-crew-bundle"],
    },
};
export const COMPONENT_KINDS = Object.keys(COMPONENT_SPECS);
/** The shirt component a catalog slug grants, if any. */
export function componentForSlug(slug) {
    for (const kind of COMPONENT_KINDS) {
        if (COMPONENT_SPECS[kind].grantingSlugs.includes(slug))
            return kind;
    }
    return null;
}
/** Slugs whose purchase includes the NREMT voucher leg: the Voucher
 *  Bundle itself, and the Full Boat Bundle (A2), whose voucher leg rides
 *  the 0005 voucher inventory and reveal. The server fence is
 *  ownsVoucherGrant in lib/vouchers.server.ts; this list is its single
 *  statement, shared with client display gates. */
export const VOUCHER_GRANT_SLUGS = ["emt-voucher-bundle", "emt-full-boat-bundle"];
