"""Independent Python simulation, checked month by month against the web engine."""
import json
import subprocess
from pathlib import Path
from math import ceil

ROOT = Path(__file__).resolve().parents[1]
MONTH = 2592000
N = 12000

def duration(events):
    # Sweep start/end markers rather than merging ranges as in the browser.
    points = sorted((t, sign) for e in events if e for t, sign in zip(e, (1, -1)))
    active = previous = total = 0
    for t, change in points:
        if active:
            total += t - previous
        active += change
        previous = t
    return total

def simulate(c, seed, data):
    state = seed
    mask = 2**32-1
    def draw():
        nonlocal state
        state = (state + 0x6D2B79F5) & mask
        z = ((state ^ (state >> 15)) * (1 | state)) & mask
        z ^= (z + (z ^ (z >> 7)) * (61 | z)) & mask
        return (z ^ (z >> 14)) / 2**32
    def event(chance, minutes):
        hit = draw()*100 < chance
        length = min(MONTH,int(minutes*60*(1+(2*draw()-1)*c['jitter']/100)+.5))
        start = int(draw() * (MONTH-length+1))
        return (start,start+length) if hit and length else None
    def breach(seconds,target):
        return seconds * 100000 > MONTH * (100000-round(target*1000))
    rates=data['usdPerEur']
    for m in range(N):
        if m%12==0:
            offset=int(draw()*18)*12
        factor=1+(rates[offset]/rates[offset+m%12+1]-1)*c['fx']/100
        sample=int(draw()*12)+1
        region=event(c['regionChance'],c['regionMinutes'])
        spans=[]
        credits=bill=0
        for i,p in enumerate(c['services']):
            outages=[event(p['chance'],p['minutes']),region if p['shared'] else None]
            for rep in data['reports'].values():
                year,mm,d=map(int,rep['day'].split('-'))
                if i<4 and mm==sample:
                    start=(d-1)*86400
                    length=int(rep['minutes'][i]*60*c['impact']/100+.5)
                    if length:
                        outages.append((start,min(MONTH,start+length)))
            customer=outages.copy()
            if p['standby'] and customer[0]:
                start,end=customer[0]
                customer[0]=(start,min(end,start+p['switchTime']*60))
            spans.extend(customer)
            fee=((p['units']*p['rate']+p['extraUnits']*p['extraRate'])*(1+c['tariff']/100 if i==1 else 1)+(p['standbyFee'] if p['standby'] else 0))*factor
            bill+=fee
            if breach(duration(outages),p['sla']):
                credits+=fee*p['credit']/100
        down=duration(spans)
        ok=not breach(down,c['target'])
        owed=0 if ok else c['price']*c['penalty']/100
        gap=max(0,owed-credits)
        yield down,ok,owed,credits,gap,bill,c['price']-bill-gap,sample,2008+offset//12

def node(code, data=''):
    return json.loads(subprocess.check_output(['node', '-e', "const m=require('./public/stack-model');"+code],
                                               cwd=ROOT, input=data, encoding='utf-8'))

if __name__ == '__main__':
    data=node("console.log(JSON.stringify(require('./public/observations')))")
    assert len(data['usdPerEur'])==217
    assert [sum(r['minutes'][i]>0 for r in data['reports'].values()) for i in range(6)]==[3,4,4,1,2,3]
    for case in ['original', 'lower SLA', 'combined', 'revised', 'perfect', 'full shared outage']:
        c = node('console.log(JSON.stringify(m.original))')
        services = c['services']
        seed = 4294967295 if case=='combined' else 20261220
        if case in ('lower SLA', 'combined'):
            services[0]['sla'] = 99.5
        if case == 'combined':
            services[0].update(chance=35, minutes=180, rate=4)
            services[1].update(minutes=90, chance=25)
            services[3].update(shared=True, standby=True, switchTime=2, standbyFee=80)
            services[4].update(extraRate=.02,extraUnits=25000)
            c.update(regionChance=15, target=99.95, tariff=25, fx=100)
        if case == 'revised':
            services[0]['sla'] = 99.5
            c['target'] = 99.4
        if case == 'perfect':
            c.update(regionChance=0, target=100, impact=0)
            for p in services:
                p.update(chance=0, sla=100)
        if case == 'full shared outage':
            c.update(regionChance=100, regionMinutes=43200, jitter=0)
        result = node("console.log(JSON.stringify(m.simulate(JSON.parse(require('fs').readFileSync(0,'utf8')),"+str(seed)+")))", json.dumps(c))
        months = list(simulate(c, seed, data))
        for row, web in zip(months, result['rows'], strict=True):
            assert all(abs(x-web[key])<1e-7 for x,key in zip(row,['down','ok','owed','credits','gap','bill','net','sample','fxYear']))
        balances=sorted(sum(row[6] for row in months[k:k+12]) for k in range(0,N,12))
        assert sum(x<0 for x in balances)==result['negative']
        assert all(abs(balances[i]-x)<1e-6 for i,x in zip([49,499,949],result['quantiles']))
        assert sum(x[1] for x in months)==result['passed']
        if case=='perfect': assert result['passed']==N
        if case=='full shared outage': assert result['passed']==0
        assert abs(sum(x[4] for x in months)/N-result['mean'])<1e-7
        assert abs(sum(x[5] for x in months)/N-result['meanBill'])<1e-7
        p95 = sorted(x[0] for x in months)[ceil(.95*N)-1]
        limit = max(0,100000-sum(100000-round(p['sla']*1000) for p in services))
        offer = min(limit//10, (MONTH-p95)*10000//MONTH)/100
        assert offer == result['offer'] and p95 == result['p95']
        print(case, sum(x[1] for x in months), 'passes, P95 seconds', p95, 'offer', offer,
              'average gap', round(sum(x[4] for x in months)/N,2))
