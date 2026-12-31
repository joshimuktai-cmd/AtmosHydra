import json, math, os

LON0, LAT0 = 75.7503, 26.9555
r = math.radians(LAT0)
MLAT = 111132.92 - 559.82*math.cos(2*r) + 1.175*math.cos(4*r)
MLON = 111412.84*math.cos(r) - 93.5*math.cos(3*r)

# The area is laid out in metres, then scaled to fit at z17.5 - the zoom where pole,
# feeder pillar and distribution box reach their icons. MapLibre serves 512 px tiles,
# so z17.5 is about 0.377 m/px: a 900 x 640 frame holds roughly 300 x 200 m once
# padded. Anything wider and fitBounds drops below 17.5 and those three vanish.
SX, SY = 0.29, 0.36

def P(x, y):
    return [round(LON0 + (x*SX)/MLON, 7), round(LAT0 + (y*SY)/MLAT, 7)]

_n = [0]
def nid():
    _n[0] += 1
    return _n[0]

def pt(t, x, y, **kw):
    p = {"type": t}
    p.update(kw)
    return {"type": "Feature", "id": nid(), "properties": p, "geometry": {"type": "Point", "coordinates": P(x, y)}}

def line(coords, **kw):
    return {"type": "Feature", "id": nid(), "properties": dict(kw),
            "geometry": {"type": "LineString", "coordinates": [P(*c) for c in coords]}}

def poly(x, y, w, h, **kw):
    ring = [P(x-w/2, y-h/2), P(x+w/2, y-h/2), P(x+w/2, y+h/2), P(x-w/2, y+h/2), P(x-w/2, y-h/2)]
    return {"type": "Feature", "id": nid(), "properties": dict(kw),
            "geometry": {"type": "Polygon", "coordinates": [ring]}}

def fc(feats):
    return {"type": "FeatureCollection", "features": feats}

# ---- geometry of the area, in metres from the centre ----
SS   = (-280, 120)
PY1, PY2, PY3 = (-540, 190), (-450, 165), (-360, 140)
RMU1 = (-160, 100)
DT1  = (-40, 80)
BLK  = (60, 62)
DT2  = (170, 45)
RMU2 = (-250, -20)
DT3  = (-200, -130)
DRE  = (340, 0)
CL   = (300, -80)
DSUB = (110, -55)
PL1, PL2, PL3 = (-50, 20), (-70, -40), (-95, -105)
PL4, PL5 = (-240, -180), (-270, -240)
FP   = (10, -30)
DB   = (-120, -165)
PLD  = (-35, -140)        # double pole
EVC  = (105, -125)        # EV charger
CM1, CM2 = (-25, -70), (-140, -130)
CM3 = (-300, -285)

HV, MV, LV = 33000, 11000, 415

# ---- feeder segments ----
hv_segs = [line([(-620, 210), PY1, PY2, PY3, SS], id="f-hv-1", feeder_id="hv-1",
                feeder_name="Jhotwara 33 KV", feeder_code="3301", voltage=HV,
                conductor_type="acsr_dog", phase=3, line_travel="overhead")]

mv_segs = [
    line([SS, RMU1, DT1, BLK, DT2], id="f-mv-1", feeder_id="mv-1", feeder_name="Ashoka",
         feeder_code="1028992", voltage=MV, conductor_type="acsr_rabbit", phase=3, line_travel="overhead"),
    line([SS, (-300, 40), RMU2, DT3], id="f-mv-2", feeder_id="mv-2", feeder_name="JDA",
         feeder_code="1028994", voltage=MV, conductor_type="xlpe_11kv_3c_x_185_sqmm", phase=3,
         line_travel="underground"),
    line([DT2, (260, 25), DRE], id="f-mv-3", feeder_id="mv-3", feeder_name="Sitapura",
         feeder_code="1028996", voltage=MV, conductor_type="acsr_rabbit", phase=3, line_travel="overhead"),
    line([(260, 25), CL], id="f-mv-4", feeder_id="mv-3", feeder_name="Sitapura", feeder_code="1028996",
         voltage=MV, conductor_type="acsr_rabbit", phase=3, line_travel="overhead"),
    line([DT2, DSUB], id="f-mv-5", feeder_id="mv-1", feeder_name="Ashoka", feeder_code="1028992",
         voltage=MV, conductor_type="xlpe_11kv_3c_x_185_sqmm", phase=3, line_travel="underground"),
]

lv_segs = [
    line([DT1, PL1, PL2, PL3, DB], id="f-lv-1", feeder_id="lv-1", feeder_name="Ashoka LT-1",
         feeder_code="1028992-1", voltage=LV, conductor_type="abc_3x95", phase=3, line_travel="overhead"),
    line([PL1, FP], id="f-lv-2", feeder_id="lv-1", feeder_name="Ashoka LT-1", feeder_code="1028992-1",
         voltage=LV, conductor_type="abc_3x95", phase=3, line_travel="overhead"),
    line([DT3, PL4, PL5], id="f-lv-3", feeder_id="lv-2", feeder_name="JDA LT-2", feeder_code="1028994-1",
         voltage=LV, conductor_type="abc_3x95", phase=3, line_travel="underground"),
]

svc = [
    line([PL2, CM1], id="sc-1", voltage=LV, line_travel="overhead", conductor_type="abc_2x16"),
    line([PL3, CM2], id="sc-2", voltage=LV, line_travel="overhead", conductor_type="abc_2x16"),
    line([PL5, CM3], id="sc-3", voltage=LV, line_travel="underground", conductor_type="abc_2x16"),
]

# ---- assets ----
assets_hv = [
    pt("substation", *SS, id="a-ss-1", name="JHOTWARA GRID", serial="26", internal_id="2-5-3-1-12-26",
       power_rating=16000000, incoming_voltage=HV, outgoing_voltage=MV, voltage=HV),
    pt("dre", *DRE, id="a-dre-1", name="Jhotwara Solar", serial="1", internal_id="2-5-3-1-14-1", voltage=MV),
    pt("customer_load", *CL, id="a-cl-1", name="Tata Bhani Company", serial="1",
       internal_id="2-5-3-1-15-1", voltage=MV),
]
assets_lv = [
    pt("rmu", *RMU1, id="a-rmu-1", name="Ashoka RMU", asset_code="1028992 B", serial="3",
       internal_id="2-6-1-3-11-35-40-3", voltage=MV),
    pt("rmu", *RMU2, id="a-rmu-2", asset_code="1028994 A", serial="4",
       internal_id="2-6-1-3-11-35-40-4", voltage=MV),
]
dense = [
    pt("pylon", *PY1, id="a-py-1", serial="1", internal_id="2-6-1-3-11-20-1", voltage=HV),
    pt("pylon", *PY2, id="a-py-2", serial="2", internal_id="2-6-1-3-11-20-2", voltage=HV),
    pt("pylon", *PY3, id="a-py-3", serial="3", internal_id="2-6-1-3-11-20-3", voltage=HV),
    pt("blocked", *BLK, id="a-blk-1", serial="1", internal_id="2-6-1-3-11-21-1", voltage=MV),
    pt("dist_transformer", *DT1, id="a-dt-1", serial="1", internal_id="2-6-1-3-11-38-1", voltage=MV),
    pt("dist_transformer", *DT2, id="a-dt-2", serial="2", internal_id="2-6-1-3-11-38-2", voltage=MV),
    pt("dist_transformer", *DT3, id="a-dt-3", serial="3", internal_id="2-6-1-3-11-38-3", voltage=MV),
    pt("dist_substation", *DSUB, id="a-ds-1", serial="7", internal_id="2-6-1-3-11-39-7", voltage=MV),
    pt("pole", *PL1, id="a-pl-1", serial="1", internal_id="2-6-1-3-11-32-1", voltage=LV),
    pt("pole", *PL2, id="a-pl-2", serial="2", internal_id="2-6-1-3-11-32-2", voltage=LV),
    pt("pole", *PL3, id="a-pl-3", serial="3", internal_id="2-6-1-3-11-32-3", voltage=LV),
    pt("pole", *PL4, id="a-pl-4", serial="4", internal_id="2-6-1-3-11-32-4", voltage=LV),
    pt("pole", *PL5, id="a-pl-5", serial="5", internal_id="2-6-1-3-11-32-5", voltage=LV),
    pt("feeder_pilar", *FP, id="a-fp-1", serial="1", internal_id="2-6-1-3-11-33-1", voltage=LV),
    pt("distribution_box", *DB, id="a-db-1", serial="1", internal_id="2-6-1-3-11-34-1", voltage=LV),
    # ev_charger and pole_double carry full 7-cell icon sets in the sprite sheet but
    # have no layers in the live style; build_page.py clones a sibling family for them
    pt("pole_double", *PLD, id="a-pld-1", serial="6", internal_id="2-6-1-3-11-35-6", voltage=LV),
    pt("ev_charger", *EVC, id="a-ev-1", name="Jhotwara Charge Point",
       internal_id="2-6-1-3-11-36-1", voltage=LV),
    pt("customer_meter", *CM1, id="a-cm-1", serial="1", internal_id="2-6-1-3-11-41-1", voltage=LV),
    pt("customer_meter", *CM2, id="a-cm-2", serial="2", internal_id="2-6-1-3-11-41-2", voltage=LV),
    pt("customer_meter", *CM3, id="a-cm-3", serial="3", internal_id="2-6-1-3-11-41-3", voltage=LV),
]
# the dt-cluster source feeds the singleton + cluster layers, which only draw below z15
dt_cluster = [
    pt("dist_transformer", *DT1, id="c-dt-1", serial="1", internal_id="2-6-1-3-11-38-1", voltage=MV),
    pt("dist_transformer", *DT2, id="c-dt-2", serial="2", internal_id="2-6-1-3-11-38-2", voltage=MV),
    pt("dist_transformer", *DT3, id="c-dt-3", serial="3", internal_id="2-6-1-3-11-38-3", voltage=MV),
    pt("dist_substation", *DSUB, id="c-ds-1", serial="7", internal_id="2-6-1-3-11-39-7", voltage=MV),
]

switches = [
    pt("substation", *SS, id="a-ss-1", status="default"),
    pt("rmu", *RMU1, id="a-rmu-1", status="error"),
    pt("rmu", *RMU2, id="a-rmu-2", status="warning"),
    pt("pole", *PL1, id="a-pl-1", status="indigo"),
    pt("feeder_pilar", *FP, id="a-fp-1", status="default"),
    pt("dist_substation", *DSUB, id="a-ds-1", status="default"),
]

# a premise holds its meter, but the meter is not at the centroid: the premise label
# sits 1.8 em below that point and would take the icon's slot (icon-allow-overlap is false)
PO = (16, 12)
premises = [
    poly(CM1[0]+PO[0], CM1[1]+PO[1], 44, 34, id="p-1", code="JH/14/221", name="Shree Niwas"),
    poly(CM2[0]+PO[0], CM2[1]+PO[1], 42, 36, id="p-2", code="JH/14/238", name="Gokul Residency"),
    poly(CM3[0]+PO[0], CM3[1]+PO[1], 46, 34, id="p-3", code="JH/14/244", name="Sunderam Company"),
    poly(FP[0]+40, FP[1]-10, 38, 30, id="p-4", code="JH/14/118"),
]

out = {
    "martin-feeder-segments-hv": fc(hv_segs),
    "martin-feeder-segments-lv": fc(mv_segs + lv_segs),
    "martin-feeder-routes-hv": fc(hv_segs),
    "martin-feeder-routes-lv": fc(mv_segs + lv_segs),
    "martin-service-cables-lv": fc(svc),
    "martin-assets-hv": fc(assets_hv),
    "martin-assets-lv": fc(assets_lv),
    "martin-assets-lv-dense": fc(dense),
    "martin-assets-lv-dt-cluster": fc(dt_cluster),
    "martin-premise": fc(premises),
    "switch-indicators": fc(switches),
    "selected-asset": fc([]),
}
os.makedirs("build", exist_ok=True)
json.dump(out, open("build/fixture.json", "w"), separators=(",", ":"))
n = sum(len(v["features"]) for v in out.values())
print("fixture written:", n, "features across", len(out), "sources")
print("centre", LON0, LAT0, "| m/deg lon", round(MLON), "lat", round(MLAT))
