import trimesh as tr, numpy as np
def heart():
 for path in ['heart','veins']:
  sc=tr.load(path+'.glb',force='scene')
  for n in sc.graph.nodes_geometry:
   g=sc.geometry[sc.graph[n][1]].copy().apply_transform(sc.graph[n][0])
   g.vertices=np.array(g.vertices)*1000-np.array([25,460,-57])
   g.merge_vertices(digits_vertex=3,merge_tex=True,merge_norm=True)
   yield n[5:] if n[:5]=='VH_F_' else n,g
if __name__=='__main__':
 for i,(n,m) in enumerate(heart()):
  print(i,n,len(m.vertices),round(m.volume),m.is_watertight,np.round(m.bounds,0).astype(int).flatten())
