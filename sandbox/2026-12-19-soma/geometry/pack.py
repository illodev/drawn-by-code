from field import *
v=np.load('grid.npz')
# Decimate only the smooth regions before subdivision in JS.
for i,m in list(ms.items()):
 fac=.33 if i<9 else (.63 if i<14 else (.48 if i in (27,35,46,40) else .70))
 if len(m.faces)>400:
  m=m.simplify_quadric_decimation(face_count=int(len(m.faces)*fac))
  ms[i]=m
 if 9<=i<=13:
  d=nd.map_coordinates(v['vd'],pix(m.vertices).T,order=1)
  m.attributes=np.clip(250-14*d,0,254)
m=tr.load('fat.ply',process=False)
m=m.simplify_quadric_decimation(face_count=16200)
m.remove_unreferenced_vertices()
ms[51]=m
print('fat',len(m.vertices))
save(ms,'geo.b64')
