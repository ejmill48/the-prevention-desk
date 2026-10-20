#!/usr/bin/env python3
"""Security F3 guard — fail closed on plaintext keyed data in the baked app.

    python3 f3_guard.py <bakedAppDir> [canaries.json]

The baked app payload is what ships publicly (hosted artifact / store TWA),
so it must contain NO plaintext paid-bank or member/PLUS keyed content:
  - vault.enc.json must exist and be a well-formed v2 vault file holding
    BOTH AES-256-GCM envelopes (`member` and `plus` — the Fix Loop B tier
    split: PLUS datasets sit under their own key, served only to PLUS
    accounts);
  - bank.js must be the data-free stub (no TBANK array);
  - qotd-pool.js must not assign a populated QOTD_POOL;
  - no canary string (distinctive stems/scenarios/definitions from the
    keyed datasets, written per tier by vault_bake.mjs, pre-filtered
    against every public file) may appear in ANY baked app file except
    the allowlist: diagdata.js (the free 15-Q sample diagnostics — public
    by design) and vault.enc.json itself (ciphertext). A PLUS-tier canary
    anywhere in plaintext means PLUS content escaped the PLUS envelope;
    a member-tier canary means member content escaped the member envelope.
Exit 0 = clean. Exit 1 = STOP THE BUILD.
"""
import json, os, sys

ALLOWLIST = {'diagdata.js', 'vault.enc.json'}


def main():
    app_dir = sys.argv[1]
    canary_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
        os.path.dirname(os.path.abspath(__file__)), '.vault-canaries.json')
    failures = []

    enc_path = os.path.join(app_dir, 'vault.enc.json')
    if not os.path.exists(enc_path):
        failures.append('vault.enc.json missing from the baked app')
    else:
        try:
            env = json.load(open(enc_path, encoding='utf-8'))
            assert env.get('v') == 2, 'vault file is not format v2 (tier split)'
            for tier in ('member', 'plus'):
                sub = env.get(tier) or {}
                assert sub.get('alg') == 'AES-256-GCM' and sub.get('iv') \
                    and sub.get('ct'), f'{tier} envelope malformed'
        except Exception as e:
            failures.append(f'vault.enc.json is not a valid v2 tiered vault: {e}')

    bank = os.path.join(app_dir, 'bank.js')
    if os.path.exists(bank):
        s = open(bank, encoding='utf-8').read()
        if 'const TBANK' in s or '"a":' in s:
            failures.append('bank.js still carries TBANK data')
    else:
        failures.append('bank.js missing (stub expected)')

    pool = os.path.join(app_dir, 'qotd-pool.js')
    if os.path.exists(pool):
        s = open(pool, encoding='utf-8').read()
        if 'window.QOTD_POOL=[{' in s or 'window.QOTD_POOL = [{' in s:
            failures.append('qotd-pool.js still assigns a populated QOTD_POOL')
    else:
        failures.append('qotd-pool.js missing (public engine expected)')

    tiered = {}
    if not os.path.exists(canary_path):
        failures.append(f'canary file missing: {canary_path} (vault_bake.mjs writes it)')
    else:
        raw = json.load(open(canary_path, encoding='utf-8'))
        for tier in ('member', 'plus'):
            if raw.get(tier):
                tiered[tier] = raw[tier]
        if not tiered and raw.get('canaries'):
            tiered = {'keyed': raw['canaries']}
    canary_total = sum(len(v) for v in tiered.values())

    hits = []
    if tiered:
        needles = [(tier, c, c.encode('utf-8'))
                   for tier, cs in tiered.items() for c in cs]
        for dirpath, _dirs, files in os.walk(app_dir):
            for fn in files:
                if fn in ALLOWLIST:
                    continue
                raw = open(os.path.join(dirpath, fn), 'rb').read()
                for tier, text, needle in needles:
                    if needle in raw:
                        hits.append(f'{fn}: [{tier} tier] {text[:70]}…')
                        break
    if hits:
        failures.append('plaintext keyed content found in baked app files:')
        failures += ['  ' + h for h in hits[:20]]

    if failures:
        print('\n*** BUILD STOPPED — SECURITY F3 GUARD ***')
        for f in failures:
            print(f)
        print('The public app payload must ship the banks encrypted '
              '(vault.enc.json, member + PLUS envelopes), never as readable '
              'text. Fix the vault bake step — never waive this guard.')
        sys.exit(1)
    print(f'  SECURITY F3 guard: v2 vault encrypted (member + PLUS envelopes), '
          f'no plaintext keyed content in the baked app ({canary_total} '
          f'canaries clean: ' +
          ', '.join(f'{len(v)} {t}' for t, v in sorted(tiered.items())) + ')')


if __name__ == '__main__':
    main()
