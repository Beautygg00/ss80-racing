import json,math
data=json.load(open('geo/osm.json'))['elements']
nodes={a['id']:(round((a['lon']-11.876)*78300,2),round((45.3985-a['lat'])*111135,2)) for a in data if a['type']=='node'}
ways={a['id']:[a.get('tags',{}),[nodes[i] for i in a['nodes']]] for a in data if a['type']=='way'}
