"""Grow illustrative secondary coronaries on a signed distance field. Store curves only."""
from lines import *
from scipy.interpolate import CubicSpline
from scipy.ndimage import map_coordinates
import random as R
R.seed(723)
rand=R.uniform
ex=np.load('ex.npy')
grad=np.array(np.gradient(ex,step))
def unit(v):return v/(np.linalg.norm(v)+1.e-7)
def project(p,offset):
 # Trilinear samples of the envelope and its gradient.
 for k in range(2):
  x=np.clip(pix(p),1,shape-2);i,j,l=x.astype(int)
  u,v,w=x-[i,j,l];a=np.array([1-u,u])[:,None,None]*np.array([1-v,v])[None,:,None]*np.array([1-w,w])
  n=unit((a*grad[:,i:i+2,j:j+2,l:l+2]).sum(axis=(1,2,3)))
  d=(a*ex[i:i+2,j:j+2,l:l+2]).sum()
  if k==0:dist=d
  p=p-n*(d-offset)
 return p,n,dist
data=bytearray()
lines=[]
def branch(root,dr,length,rad,side,level=0):
 pts=[root]
 p=root
 dr=unit(dr)
 wobble=rand(-.18,.18)
 N=max(4,int(length/1.26));L=length/N
 for j in range(1,N+1):
  p,n,d=project(p+dr*L,.12+rad*.32*(1-j/N))
  if (abs(d)>2.6 and j>1) or p[1]>23:break
  wobble=.53*wobble+rand(-.16,.16)
  dr=unit(dr-n*(dr@n)+np.cross(n,dr)*wobble)
  pts.append(p)
 if len(pts)<4:return
 pts=np.array(pts)
 q=nd.gaussian_filter1d(pts,.74,axis=0);q[0]=root
 lines.append((q,rad,side))
 if level<2 and length>7:
  parity=R.choice([-1,1])
  for j in range(R.randint(2,5),len(q)-2,R.randint(4,8)):
   if j>=len(q)-1:break
   u=j/(len(q)-1)
   dr=unit(q[j+1]-q[j-1])
   _,n,d=project(q[j],.1)
   newdir=dr+np.cross(n,dr)*parity*rand(.56,1.8)
   parity*=-1
   branch(q[j],newdir,length*rand(.33,.63)*(1-.54*u),rad*(1-.64*u)*rand(.36,.64),side,level+1)
def start(i,t,v,l,r):
 p=centres[i]
 j=round(t*(len(p)-1))
 branch(p[j],np.array(v,'f'),l,r,i>36)
# Terminal continuations, diagonal branches and paired surface branches.
centres={i:centerline(models[i]) for i in [27,28,29,30,31,33,35,39,40,41,42,44,45,46]}
for i,t,v,l,r in [
 (27,0,[1,.12,-.2],27,.8),(35,0,[.1,-.8,-1],23,.77),(45,0,[1,-1,.1],25,.68),
 (33,0,[1,-1,0],34,.88),(40,1,[1,-.5,-.05],31,.6),(41,1,[1,-.1,.2],21,.51),
 (35,.19,[-1,-1,0],26,.58),(35,.32,[1,-.3,0],29,.83),(35,.43,[-.5,-1,0],31,.79),
 (35,.58,[1,-.6,0],42,1.04),(45,.33,[-.9,-1,0],30,.58),(45,.2,[1,-1,0],18,.51),
 (27,.5,[1,.8,0],24,.77),(28,.765,[.98,-.3,.41],34,.68),(28,.68,[.7,.45,.6],21,.49),
 (33,.37,[.5,-1,.8],29,.63),(40,.58,[.1,1,.3],28,.53),(40,.66,[.25,-1,.3],21,.38),
 (28,.73,[-1,-1,.22],31,.8),(30,1,[1,.4,.5],34,.72),(31,1,[.65,-1,-.2],38,.75)]:
 start(i,t,v,l,r)
for i in [27,28,29,30,31,33,35,39,40,41,42,44,45]:
 p=centres[i]
 sign=R.choice([-1,1])
 for j in range(3,len(p)-3,R.randint(9,15)):
  root=p[j]
  _,n,d=project(root,.3)
  if abs(d)>4:continue
  dr=unit(p[j+2]-p[j-2])
  dr=unit(dr+np.cross(n,dr)*sign*rand(.85,3.8))
  sign=-sign
  branch(root,dr,rand(10,30),rand(.29,.64),i>36)
for q,rad,side in lines:
 data.extend(struct.pack('<BB',len(q),int(100*rad)+128*side))
 data.extend(np.diff(np.rint(q*16).astype(int),axis=0,prepend=0).astype('<i2').tobytes())
open('lines.b64','wb').write(base64.b64encode(zlib.compress(data,9)))
print(len(lines),len(data))
