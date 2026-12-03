"""Replay native SIMULATION only. No legal, market, timing or literary certification."""
import calendar, json
from pathlib import Path
P=Path(__file__).resolve().parent
L=json.loads((P/'ledger.json').read_text())
I=L['initial']; C=L['parameters']; rows=L['months']; checks=[]
def check(name,actual,expected):
    if actual!=expected: raise AssertionError(f'{name}: {actual!r} != {expected!r}')
    checks.append(name)
check('savings allocation',I['business_contribution_vnd']+I['personal_reserve_vnd'],I['personal_savings_vnd'])
check('capital allocation',I['setup_capital_assets_vnd']+I['setup_consumed_services_vnd']+I['opening_operating_bank_vnd'],I['business_contribution_vnd'])
check('fixed cost components',sum(C['fixed_monthly_cost_breakdown_vnd'].values()),8000000)
cash=I['opening_operating_bank_vnd']; ar=ap=adv=0
personal=I['personal_reserve_vnd']
for m,r in enumerate(rows,1):
    N=r['sold_room_nights'];R=r['earned_room_revenue_vnd']; fee=r['all_in_channel_fee_vnd'];tax=r['tax_envelope_transfer_vnd'];base=r['variable_cost_vnd']+r['fixed_cost_vnd']+r['extra_repair_cost_vnd']
    check(f'{m} period',r['month'],f'2024-{m:02d}')
    check(f'{m} available calendar',r['calendar_room_nights'],4*calendar.monthrange(2024,m)[1])
    assert 0<=N<=r['calendar_room_nights']-r['blocked_room_nights']
    check(f'{m} earned revenue',R,N*r['realised_average_rate_vnd'])
    check(f'{m} fee',fee,R*r['channel_share_percent']*15//10000)
    check(f'{m} reserve transfer',tax,R*7//100)
    check(f'{m} variable cost',r['variable_cost_vnd'],N*90000)
    check(f'{m} remainder',r['operating_remainder_before_owner_and_asset_wear_vnd'],R-base-fee-tax)
    check(f'{m} receipt bridge',r['receipts_for_earned_stays_vnd'],R+ar-r['ending_receivable_vnd'])
    check(f'{m} payable bridge',r['operating_payments_vnd'],base+ap-r['ending_operating_payable_vnd'])
    check(f'{m} opening',r['opening_operating_bank_vnd'],cash)
    cash+=r['receipts_for_earned_stays_vnd']+r['ending_future_guest_advance_vnd']-adv-r['operating_payments_vnd']-fee-tax-r['capex_vnd']-r['owner_living_draw_vnd']
    check(f'{m} cash close',r['ending_operating_bank_vnd'],cash)
    check(f'{m} available after commitments',r['uncommitted_after_payable_and_guest_advance_vnd'],cash-r['ending_operating_payable_vnd']-r['ending_future_guest_advance_vnd'])
    assert cash>=0
    ar,ap,adv=r['ending_receivable_vnd'],r['ending_operating_payable_vnd'],r['ending_future_guest_advance_vnd']
    personal+=r['owner_living_draw_vnd']-5000000
    assert personal>=0
for k,v in L['totals'].items(): check('total '+k,v,sum(r[k] for r in rows))
check('independent annual revenue reference',L['totals']['earned_room_revenue_vnd'],299020000)
check('independent room-night reference',L['totals']['sold_room_nights'],608)
check('independent available cash reference',cash-ap-adv,99174200)
check('living reserve bridge',personal,L['opportunity_cost']['personal_reserve_end_vnd'])
check('tax pool bridge',C['tax_cash_pool']['transfers_vnd']-C['tax_cash_pool']['assumed_payments_vnd'],C['tax_cash_pool']['remaining_ring_fenced_vnd'])
for k,e in L['per_booking_examples'].items():check('booking '+k,e['price']-e['channel_fee']-e['tax_set_aside']-e['variable_cost'],e['remainder_before_fixed_and_owner'])
print(json.dumps(dict(status='PASS arithmetic in declared simulation',checks=len(checks),annual_revenue=L['totals']['earned_room_revenue_vnd'],operating_remainder=L['totals']['operating_remainder_before_owner_and_asset_wear_vnd'],uncommitted_cash=cash-ap-adv,not_established=['Actual market prices or occupancy','actual assessed taxes or legal compliance','intraday liquidity','accounting/economic profit','human listening quality']),ensure_ascii=False,indent=2))
