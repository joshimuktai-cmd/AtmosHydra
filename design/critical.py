#!/usr/bin/env python3
"""The Critical label from 'DT Health: Monthly Risk Rules (4-week)'.

A Critical week: the DT is High that week, all 4 weeks of the window (that week
and the 3 before) have a rating, and at least 3 of the 4 are High.
A month is Critical if at least one of its weeks is a Critical week.
WINDOW_WEEKS = 4, CRITICAL_MIN_HIGH_WEEKS = 3.

Weeks here are the 12 in the doc's worked examples, oldest first:
  0-2   late Sep   14, 21, 28 Sep
  3-6   October     5, 12, 19, 26 Oct
  7-11  November    2,  9, 16, 23, 30 Nov
"""
import random

WINDOW_WEEKS = 4
CRITICAL_MIN_HIGH_WEEKS = 3
OCT = range(3, 7)
NOV = range(7, 12)


def critical_week(seq, i):
    """Is week i a Critical week? seq is a list of 'H'/'M'/'L'/'-'."""
    if i < WINDOW_WEEKS - 1:
        return False
    win = seq[i - WINDOW_WEEKS + 1:i + 1]
    if seq[i] != 'H':
        return False
    if any(w == '-' for w in win):          # a no-data week blocks, never causes
        return False
    return win.count('H') >= CRITICAL_MIN_HIGH_WEEKS


def critical_weeks(seq, idxs):
    return [i for i in idxs if critical_week(seq, i)]


def is_critical(seq, idxs):
    return len(critical_weeks(seq, idxs)) > 0


# ---------------------------------------------------------------- the oracle
# The 14 worked examples, verbatim. Columns: late Sep | October | November,
# then the doc's expected answers for October and November.
EXAMPLES = [
    ('LLL', 'HHHH', 'HHHHH', True,  True),
    ('LLL', 'LLHH', 'HHLLL', False, True),
    ('LLL', 'LLLH', 'HHLLL', False, True),
    ('LLL', 'LLLH', 'LLLLL', False, False),
    ('HHH', 'LLLL', 'LLLLL', False, False),
    ('LHH', 'HLLL', 'LLLLL', True,  False),
    ('LLL', 'HLHH', 'LLLLL', True,  False),
    ('LLL', 'HHHL', 'LLLLL', True,  False),
    ('LLL', 'LLHL', 'LLLLL', False, False),
    ('MMM', 'MMMM', 'MMMMM', False, False),
    ('LLL', 'HHH-', '--HHH', True,  False),
    ('LLL', '----', 'LL-LL', False, False),
    ('LLL', 'LLLL', 'HLHLH', False, False),
    ('LLL', 'LLLL', 'HHLHL', False, True),
]


def check_examples(verbose=False):
    fails = []
    for n, (sep, oct_, nov, want_o, want_n) in enumerate(EXAMPLES, 1):
        seq = list(sep + oct_ + nov)
        assert len(seq) == 12, 'row %d is not 12 weeks' % n
        got_o, got_n = is_critical(seq, OCT), is_critical(seq, NOV)
        ok = (got_o == want_o and got_n == want_n)
        if not ok:
            fails.append((n, want_o, got_o, want_n, got_n))
        if verbose:
            print('  %2d %s|%s|%s  Oct %-5s %-5s  Nov %-5s %-5s  %s' % (
                n, sep, oct_, nov, want_o, got_o, want_n, got_n, 'ok' if ok else 'FAIL'))
    return fails


# ---------------------------------------------------------------- the fixture
# Live gives the month's High/Medium/Low split but exposes no per-DT weekly
# ratings, so weekly sequences are modelled from the month rating and Critical
# is then computed by the rule above rather than chosen.
LIVE_OCT = {'H': 182, 'M': 12050, 'L': 19036}     # read off live, 1-31 Oct 2026

# Calibrated so the Critical rate matches the only real one in the doc: Kotputli,
# 37 Critical of 2,925 DTs in October (1.26%). Grid search over P(High week) for
# High- and Medium-month DTs; everything else follows.
WEEK_P = {   # P(week rating | month rating): H, M, L, no data
    'H': [0.60, 0.180, 0.120, 0.10],
    'M': [0.14, 0.541, 0.279, 0.04],
    'L': [0.004, 0.170, 0.806, 0.02],
}
CAUSES = ['O', 'V', 'OV']     # overloading, voltage, both


def build_fixture(seed=20261125):
    rnd = random.Random(seed)
    letters = ['H', 'M', 'L', '-']
    dts = []
    for month_rating, n in (('H', LIVE_OCT['H']), ('M', LIVE_OCT['M']), ('L', LIVE_OCT['L'])):
        p = WEEK_P[month_rating]
        for _ in range(n):
            seq = rnd.choices(letters, weights=p, k=12)
            dts.append({'month': month_rating, 'seq': seq})
    for d in dts:
        d['critOct'] = is_critical(d['seq'], OCT)
        d['critWeeksOct'] = critical_weeks(d['seq'], OCT)
        d['critNov'] = is_critical(d['seq'], NOV)
        # "latest week" = the last completed week, index 11
        d['critLatest'] = critical_week(d['seq'], 11)
        d['cause'] = rnd.choice(CAUSES)
    return dts


def summarise(dts):
    """The four labels for October. Critical replaces the DT's other label."""
    out = {'Critical': 0, 'High': 0, 'Medium': 0, 'Low': 0}
    name = {'H': 'High', 'M': 'Medium', 'L': 'Low'}
    drawn_from = {'H': 0, 'M': 0, 'L': 0}
    for d in dts:
        if d['critOct']:
            out['Critical'] += 1
            drawn_from[d['month']] += 1
        else:
            out[name[d['month']]] += 1
    latest = sum(1 for d in dts if d['critLatest'])
    return out, drawn_from, latest


if __name__ == '__main__':
    print('Rule checks against the doc\'s 14 worked examples:')
    fails = check_examples(verbose=True)
    print('')
    if fails:
        for n, wo, go, wn, gn in fails:
            print('  row %d MISMATCH: Oct want %s got %s, Nov want %s got %s' % (n, wo, go, wn, gn))
        raise SystemExit('%d of %d examples failed' % (len(fails), len(EXAMPLES)))
    print('All %d worked examples pass.' % len(EXAMPLES))

    dts = build_fixture()
    counts, drawn, latest = summarise(dts)
    total = sum(counts.values())
    print('')
    print('Fixture over %s DTs (live\'s October month ratings):' % '{:,}'.format(total))
    for k in ('Critical', 'High', 'Medium', 'Low'):
        print('  %-9s %7s' % (k, '{:,}'.format(counts[k])))
    print('  %-9s %7s   (must equal live\'s 31,268)' % ('sum', '{:,}'.format(total)))
    print('  Critical drawn from: High %d, Medium %d, Low %d' % (drawn['H'], drawn['M'], drawn['L']))
    print('  Critical in the latest completed week: %s' % '{:,}'.format(latest))
