from field import *
from skimage.morphology import skeletonize
import networkx as nx
def centerline(m):
 # Use distance along the longest path through an individual tube.
 g=nx.from_edgelist(m.edges_unique)
 part=max(nx.connected_components(g),key=len);g=g.subgraph(part)
 def far(i):
  d=nx.single_source_shortest_path_length(g,i)
  return max(d,key=d.get),d
 a,_=far(next(iter(part)));b,d=far(a)
 positions=[]
 for j in range(max(d.values())+1):
  ix=[k for k in d if d[k]==j]
  positions.append(m.vertices[ix].mean(axis=0))
 p=nd.gaussian_filter1d(positions,1.35,axis=0)
 return p
if __name__=='__main__':
 for i in [27,28,29,30,31,33,35,39,40,41,42,44,45,46]:
  p=centerline(models[i])
  print(i,len(p),p[np.linspace(0,len(p)-1,7).astype(int)].round().astype(int).tolist())
