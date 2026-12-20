from build import *
import networkx as nx
def edges(m):
 ed=m.edges_sorted[tr.grouping.group_rows(m.edges_sorted, require_count=1)]
 gg=nx.from_edgelist(ed)
 return [list(i) for i in nx.connected_components(gg)]
def fuse(indices,epsilon=.12):
 m=tr.util.concatenate([models.pop(i) for i in indices])
 v=m.vertices.copy()
 pts=np.concatenate(edges(m))
 for a,b in cKDTree(v[pts]).query_pairs(epsilon):
  k,l=pts[a],pts[b]
  v[k]=v[l]=(v[k]+v[l])/2
 m.vertices=v
 m.merge_vertices(merge_tex=True,merge_norm=True)
 m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices()
 models[indices[0]]=m
 return m
def join(m,groups):
 # Bridge the two rings of an open cut end. Follow the shorter diagonal.
 v=m.vertices
 new=[]
 for x,y in groups:
  def ring(ids):
   g=nx.from_edgelist([e for e in m.edges_unique if e[0] in ids and e[1] in ids])
   return nx.cycle_basis(g)[0]
  a,b=ring(x),ring(y)
  A=v[a];B=v[b]
  i,j=np.unravel_index(np.argmin(((A[:,None]-B[None,:])**2).sum(2)),(len(a),len(b)))
  a=np.roll(a,-i).tolist();b=np.roll(b,-j).tolist()
  if (v[a[1]]-v[a[-1]])@(v[b[1]]-v[b[-1]])<0:b=b[:1]+b[:0:-1]
  i=j=0;a.append(a[0]);b.append(b[0])
  while i+1<len(a) or j+1<len(b):
   if j+1>=len(b) or (i+1<len(a) and np.linalg.norm(v[a[i+1]]-v[b[j]])<np.linalg.norm(v[a[i]]-v[b[j+1]])):
    new.append([a[i],b[j],a[i+1]]);i+=1
   else:new.append([a[i],b[j],b[j+1]]);j+=1
 if len(new):
  m.faces=np.vstack([m.faces,new])
  m.fix_normals(multibody=True)
def base():
 a=fuse([23,22,17,21],.12)
 # Loft the two unmatched outlets to the measured distal rims. Re-use the
 # arch vertices at their roots so subdivision can smooth the junctions.
 models.pop(14);models.pop(19)
 def loft(m,q,offset,tip):
  v=m.vertices.tolist()
  faces=m.faces.tolist()
  eg=m.edges_sorted[tr.grouping.group_rows(m.edges_sorted,require_count=1)]
  edge=max([e for e in nx.cycle_basis(nx.from_edgelist(eg)) if np.linalg.norm(np.mean(m.vertices[e],0)-q)<1.1],key=len)
  x=m.vertices[edge];center=x.mean(0)
  t=x-center
  r=np.linalg.norm(t,axis=1).mean()
  axis=offset/np.linalg.norm(offset)
  target=t-(t@axis)[:,None]*axis
  target/=np.linalg.norm(target,axis=1)[:,None]
  start=edge
  for k in range(1,8):
   u=k/7
   shape=t*(1-u)+target*(tip*u)
   dest=[]
   for xyz in center+u*offset+shape:
    dest.append(len(v));v.append(xyz)
   for j in range(len(dest)):
    faces.extend([[start[j-1],dest[j-1],dest[j]],[start[j-1],dest[j],start[j]]])
   start=dest
  return tr.Trimesh(v,faces,process=False)
 for q,d,t in [([-32.88,78.44,1.53],[-7.6,11.4,1.59],4.7),([-31.8,76.7,1.5],[-8.7,13.1,1.62],3.08),([-20.64,83.47,-.05],[1.58,11.51,2.85],3.74),([-20.8,81.41,-.37],[1.74,13.57,3.17],2.39)]:
  a=loft(a,np.array(q),np.array(d),t)
 models[23]=a
 # Repair small open loops at the papillary insertions for the section cap.
 a=models[9]
 ed=a.edges_sorted[tr.grouping.group_rows(a.edges_sorted,require_count=1)]
 v=a.vertices.tolist();f=a.faces.tolist()
 for edge in nx.cycle_basis(nx.from_edgelist(ed)):
  if len(edge)>3:
   k=len(v);v.append(np.mean(a.vertices[edge],0))
   for j in range(len(edge)):f.append([edge[j],edge[j-1],k])
  else:f.append(edge)
 a=tr.Trimesh(v,f);a.fix_normals(multibody=True)
 models[9]=a
 fuse([25,24,26]);fuse([27,28,29,30]);fuse([35,31,34,32,33]);fuse([46,45,43,42,41,44,39])
 m=models[38].slice_plane([0,62,0],[0,-1,0])
 m.merge_vertices(digits_vertex=3,merge_tex=True,merge_norm=True)
 models[38]=m
 for i in [23,38,37]:
  m=models[i]
  e=edges(m)
  print(i,[(len(l),np.round(m.vertices[l].mean(0)).tolist()) for l in e if len(l)>2])
  groups=[]
  while len(e)>1:
   l=e.pop()
   c=m.vertices[l].mean(0)
   j=min(range(len(e)),key=lambda j:np.linalg.norm(m.vertices[e[j]].mean(0)-c))
   if np.linalg.norm(m.vertices[e[j]].mean(0)-c)<5 and min(len(l),len(e[j]))>=4:
    groups.append((l,e.pop(j)))
  join(m,groups)
 return models
if __name__=='__main__':
 base()
 pickle.dump(models,open('base.pkl','wb'))
 save(models,'geo.b64')
