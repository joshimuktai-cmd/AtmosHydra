#!/usr/bin/env python3
"""Turns the Critical fixture into the numbers the page renders."""
import datetime, random
import critical as C

# live's traced daily risk series for October (see electra-dt-health memory note)
RISK_H = [324,456,456,456,522,522,588,588,654,588,654,918,984,852,918,852,852,918,852,786,852,852,852,
          720,654,654,720,720,588,786,852]
RISK_M = [21262,21063,21262,23838,30707,23705,23507,24960,25026,24894,24894,21724,21922,21922,20931,
          18289,18487,18950,19280,20667,19478,20799,21526,22781,22054,20073,25225,22054,21328,19148,15911]
TOTAL  = [31268,31475,31578,31635,31692,31770,31902,32063,32319,32551,32702,32908,33112,33270,33705,
          33780,34222,34389,34578,34703,34853,35108,35510,35652,35667,35807,35854,36003,36035,36062,36065]


# 15 weeks: 3 lead-in weeks before the doc's 12, so that the week of 28 Sep --
# which contains 1-4 October -- has a full 4-week window behind it.
LEAD = 3

def october_weeks():
    """15 Mondays. The doc's week i is index i + LEAD; October's are 6..9."""
    first = datetime.date(2026, 8, 24)
    return [first + datetime.timedelta(days=7 * i) for i in range(15)]


def build_long_fixture(seed=20261125):
    """Same model as critical.build_fixture, over 15 weeks."""
    rnd = random.Random(seed)
    letters = ['H', 'M', 'L', '-']
    dts = []
    for month_rating, n in (('H', C.LIVE_OCT['H']), ('M', C.LIVE_OCT['M']), ('L', C.LIVE_OCT['L'])):
        p = C.WEEK_P[month_rating]
        for _ in range(n):
            dts.append({'month': month_rating, 'seq': rnd.choices(letters, weights=p, k=15)})
    oct_idx = range(LEAD + 3, LEAD + 7)
    for d in dts:
        d['critOct'] = C.is_critical(d['seq'], oct_idx)
        d['critWeeksOct'] = C.critical_weeks(d['seq'], oct_idx)
        d['critLatest'] = C.critical_week(d['seq'], 14)
        d['cause'] = rnd.choice(C.CAUSES)
    return dts


def day_week_index(d, mondays):
    """Which fixture week contains day d."""
    for i in range(len(mondays) - 1, -1, -1):
        if d >= mondays[i]:
            return i
    return 0


def summarise_long(dts):
    out = {'Critical': 0, 'High': 0, 'Medium': 0, 'Low': 0}
    name = {'H': 'High', 'M': 'Medium', 'L': 'Low'}
    drawn = {'H': 0, 'M': 0, 'L': 0}
    for d in dts:
        if d['critOct']:
            out['Critical'] += 1
            drawn[d['month']] += 1
        else:
            out[name[d['month']]] += 1
    return out, drawn


def build():
    dts = build_long_fixture()
    counts, drawn = summarise_long(dts)
    mondays = october_weeks()

    # Critical per week (rule E5: the count is the same for every day of a week)
    per_week = [sum(1 for d in dts if C.critical_week(d['seq'], i)) for i in range(15)]

    # the four daily series. Critical comes out of High first, then Medium, then Low.
    days = [datetime.date(2026, 10, i) for i in range(1, 32)]
    crit_d, high_d, med_d, low_d = [], [], [], []
    for n, day in enumerate(days):
        wi = day_week_index(day, mondays)
        c = per_week[wi]
        h, m = RISK_H[n], RISK_M[n]
        l = max(0, TOTAL[n] - h - m)
        take = min(c, h); h -= take; rest = c - take
        take = min(rest, m); m -= take; rest -= take
        l = max(0, l - rest)
        crit_d.append(c); high_d.append(h); med_d.append(m); low_d.append(l)

    # a DT for the detail page: Critical in October, so the badge has something to say
    sample = next(d for d in dts if d['critOct'] and d['seq'][14] != '-')

    # zone and feeder splits, shared out by Total DTs (modelled, like the fixture)
    rnd = random.Random(7)
    zones = [('JAIPUR_ZONE', 27468), ('KOTA_ZONE', 3800), ('BHARATPUR_ZONE', 0)]
    feeders = [('Badgaon', 77), ('Aashpura', 271), ('Shukalawas', 98), ('Sunariya', 61), ('ITAWA NO.2 11KV', 58)]

    def share(rows, total_crit, total_high, grand):
        out = []
        for name, n in rows:
            if grand == 0 or n == 0:
                out.append((name, 0, 0)); continue
            c = int(round(total_crit * n / float(grand)))
            h = int(round(total_high * n / float(grand)))
            out.append((name, c, h))
        return out

    zone_split = share(zones, counts['Critical'], counts['High'], sum(n for _, n in zones))
    # feeders are a sample of the population, so scale off their own DT counts
    feed_total = sum(n for _, n in feeders)
    feed_split = []
    for name, n in feeders:
        c = max(0, int(round(counts['Critical'] * n / float(sum(z for _, z in zones)))))
        h = max(0, int(round(counts['High'] * n / float(sum(z for _, z in zones)))))
        feed_split.append((name, c, h))

    oct_nov = range(LEAD + 3, 15)
    crit_range = sum(1 for d in dts if C.is_critical(d['seq'], oct_nov))
    # the window each ribbon state asks about
    win = {
        'day':   per_week[LEAD + 5],          # 21 Oct sits in the week of 19 Oct
        'week':  per_week[LEAD + 3],          # the week of 5 Oct
        'month': counts['Critical'],
        'range': crit_range,
        'now':   per_week[14],                # Critical in the latest completed week
    }
    # the sample DT's last 12 completed weeks, for the strip and the detail table
    rnd2 = random.Random(31)
    seq = sample['seq']
    weeks = []
    for i in range(3, 15):
        r = seq[i]
        crit = C.critical_week(seq, i)
        if r == 'H':
            ov, un, hvr, lvr = rnd2.uniform(72, 94), rnd2.uniform(1, 8), rnd2.uniform(60, 88), rnd2.uniform(0, 4)
        elif r == 'M':
            ov, un, hvr, lvr = rnd2.uniform(28, 55), rnd2.uniform(10, 30), rnd2.uniform(20, 48), rnd2.uniform(2, 10)
        elif r == 'L':
            ov, un, hvr, lvr = rnd2.uniform(2, 18), rnd2.uniform(40, 70), rnd2.uniform(1, 12), rnd2.uniform(70, 92)
        else:
            ov = un = hvr = lvr = None
        cause = None
        if r == 'H':
            cause = 'O' if ov >= 70 and hvr < 70 else ('V' if hvr >= 70 and ov < 70 else 'OV')
        weeks.append({'monday': mondays[i].strftime('%-d %b'), 'iso': mondays[i].isoformat(),
                      'r': r, 'crit': crit, 'cause': cause,
                      'ov': ov, 'un': un, 'hvr': hvr, 'lvr': lvr,
                      'inOct': mondays[i].month == 10})
    last4 = [w['r'] for w in weeks[-4:]]
    status = {'now': weeks[-1]['r'], 'highOf4': last4.count('H'),
              'rated4': all(r != '-' for r in last4)}
    crit_oct_weeks = [w['monday'] for w in weeks if w['crit'] and w['inOct']]

    return {
        'weeks': weeks, 'status': status, 'crit_oct_weeks': crit_oct_weeks,
        'win': win, 'crit_range': crit_range,
        'counts': counts, 'drawn': drawn, 'per_week': per_week,
        'latest_week_critical': per_week[14],
        'crit_d': crit_d, 'high_d': high_d, 'med_d': med_d, 'low_d': low_d,
        'sample': sample, 'zone_split': zone_split, 'feed_split': feed_split,
        'mondays': [m.isoformat() for m in mondays],
    }


if __name__ == '__main__':
    d = build()
    print('counts        ', d['counts'], 'sum', sum(d['counts'].values()))
    print('critical/week ', d['per_week'])
    print('latest week   ', d['latest_week_critical'])
    print('day 1  C/H/M/L', d['crit_d'][0], d['high_d'][0], d['med_d'][0], d['low_d'][0],
          '= ', d['crit_d'][0] + d['high_d'][0] + d['med_d'][0] + d['low_d'][0], 'vs total', TOTAL[0])
    print('day 31 C/H/M/L', d['crit_d'][30], d['high_d'][30], d['med_d'][30], d['low_d'][30],
          '= ', d['crit_d'][30] + d['high_d'][30] + d['med_d'][30] + d['low_d'][30], 'vs total', TOTAL[30])
    print('sample DT     ', ''.join(d['sample']['seq']), 'critOct', d['sample']['critOct'],
          'weeks', d['sample']['critWeeksOct'], 'cause', d['sample']['cause'])
    print('zones         ', d['zone_split'])
    print('feeders       ', d['feed_split'])
