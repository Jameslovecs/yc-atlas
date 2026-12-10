"""Build a small, self-hosted SVG basemap from public-domain Natural Earth data."""
import json, math, pathlib, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'

def simplify(points, tolerance=.12):
    if len(points)<3:return points
    ax,ay=points[0];bx,by=points[-1];dx,dy=bx-ax,by-ay
    def distance(p):
        t=max(0,min(1,((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy))) if dx or dy else 0
        return math.hypot(p[0]-ax-t*dx,p[1]-ay-t*dy)
    index=max(range(1,len(points)-1),key=lambda i:distance(points[i]));maximum=distance(points[index])
    if maximum<=tolerance:return [points[0],points[-1]]
    return simplify(points[:index+1],tolerance)[:-1]+simplify(points[index:],tolerance)

def project(p):return [round((p[0]+180)*1000/360,2),round((84-p[1])*480/144,2)]
def ring_path(ring):
    pts=simplify(ring)
    if len(pts)<4:pts=ring if len(ring)<20 else pts
    return 'M'+'L'.join(','.join(str(v) for v in project(p)) for p in pts)+'Z'

def main():
    with urllib.request.urlopen(SOURCE,timeout=90) as r:raw=json.load(r)
    countries=[]
    for f in raw['features']:
        p=f['properties'];code=p['ISO_A2_EH']
        if p['ADMIN']=='Antarctica':continue
        if len(code)!=2:code='XK' if p['ADMIN']=='Kosovo' else p['ADM0_A3']
        polys=[f['geometry']['coordinates']] if f['geometry']['type']=='Polygon' else f['geometry']['coordinates']
        countries.append({'code':code,'name':p['NAME_EN'],'name_zh':p['NAME_ZH'],'point':project([p['LABEL_X'],p['LABEL_Y']]),'path':''.join(ring_path(ring) for poly in polys for ring in poly)})
    # Natural Earth represents some dependent territories separately under one ISO code.
    merged={}
    for region in countries:
        if region['code'] in merged: merged[region['code']]['path']+=region['path']
        else: merged[region['code']]=region
    countries=list(merged.values())
    output={'meta':{'source':SOURCE,'license':'Public domain — Natural Earth','terms':'https://www.naturalearthdata.com/about/terms-of-use/','projection':'Equirectangular; schematic world view; Antarctica omitted','width':1000,'height':480},'countries':countries}
    (ROOT/'dist/data/world.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n')
    print('Basemap regions:',len(countries))
if __name__=='__main__':main()
