"""Generate compact reference geometry for SOMA. Distances are in millimetres.
HRA v1.3, K. Browne and H. Schlehlein, CC BY 4.0, see styles/soma/README.md.
"""
import numpy as np, trimesh as tr, os, pickle, zlib, struct, base64
from scipy.spatial import cKDTree
from names import heart
if not os.path.isfile("source.pkl"):
 models={}
 for i,(name,g) in enumerate(heart()):
  if i>50:break
  if i in (15,16,18,20,36):continue
  # Shorten the column behind the heart and the venous inlet.
  if i==21:g=g.slice_plane([0,-20,0],[0,1,0])
  if i==37:g=g.slice_plane([0,-64,0],[0,1,0])
  g.merge_vertices(digits_vertex=3,merge_tex=True,merge_norm=True)
  g.update_faces(g.nondegenerate_faces());g.remove_unreferenced_vertices()
  models[i]=g
 pickle.dump(models,open('source.pkl','wb'))
else:models=pickle.load(open('source.pkl','rb'))
def save(models,path):
 dat=bytearray()
 dat.extend(struct.pack('<I',len(models)))
 for i,m in models.items():
  p=np.rint(m.vertices*16).astype(np.int32)
  # Reorder positions by first appearance, code coordinate deltas and triangle offsets.
  f=np.asarray(m.faces).astype(np.int32)
  cells=np.floor((p[f].mean(axis=1)+2048)*.5).astype('int64')
  ordercode=np.zeros(len(f),'int64')
  for j in range(12):
   for k in range(3):ordercode|=((cells[:,k]>>j)&1)<<(3*j+k)
  f=f[ordercode.argsort()]
  flat=f.ravel()
  ids,first,idx=np.unique(flat,return_index=True,return_inverse=True)
  order=first.argsort()
  p=p[ids[order]]
  f=order.argsort()[idx].reshape(-1,3)
  dat.extend(struct.pack('<III',i,len(p),len(f)))
  for v in (p,f):
   dat.extend(np.diff(v,axis=0,prepend=0).T.astype('<i2').tobytes())
  if hasattr(m,'attributes'):dat.extend(np.array(m.attributes[ids[order]],'uint8').tobytes())
  else:dat.extend(bytes(len(p)))
 compressed=zlib.compress(dat,9)
 s=base64.b64encode(compressed)
 open(path,'wb').write(s)
 print(len(dat),len(compressed),len(s))
if __name__=='__main__':save(models,'geo.b64')
