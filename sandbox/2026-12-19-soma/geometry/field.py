import os, pickle
from build import *
import scipy.ndimage as nd
from skimage.measure import marching_cubes
ms=pickle.load(open('base.pkl','rb'))
origin=np.array([-80,-83,-69])
step=.78
shape=np.ceil((np.array([93,52,63])-origin)/step).astype(int)
def pix(x):return (x-origin)/step
def voxel(idx,step=step):
 a=np.zeros(shape,bool)
 for i in idx:
  # Compute the exterior on the original ventricular surface before planar closures.
  m=models[9] if i==9 else ms[i]
  v=np.round(pix(m.voxelized(step).points)).astype(int)
  a[tuple(v[((v>=0)&(v<shape)).all(axis=1)].T)]=True
 return a
def edt(a):
 return np.float32(nd.distance_transform_edt(a)*step)
def sdf(a):
 return nd.gaussian_filter(edt(~a)-edt(a),1.1)
def surface(field):
 p,f,n,_=marching_cubes(field,level=0,gradient_direction='ascent',allow_degenerate=False)
 m=tr.Trimesh(p*step+origin,f)
 if m.volume<0:m.invert()
 return m
def envelope():
 heart=voxel([9,10,11,12,13],.63)
 d=edt(~heart)
 inflated=nd.binary_fill_holes(d<4.4)
 heart=nd.gaussian_filter(4.4-edt(inflated),1.75)
 # Anchor the fat pads to each coronary trunk, very lightly over the smaller branches.
 large=voxel([27,35],.59)
 ven=voxel([40,46],.59)
 artd=nd.gaussian_filter(edt(~large),1.5)
 vd=nd.gaussian_filter(edt(~ven),1.5)
 vess=np.minimum(artd,vd)
 random=np.random.default_rng(515)
 def noise(scale):
  return nd.zoom(random.standard_normal(size=np.maximum(3,(shape/scale).astype(int))).astype('f'),shape/np.maximum(3,(shape/scale).astype(int)),order=3)
 amt=np.clip(.55+.23*noise(13)+.085*noise(3),0,1)
 base=np.minimum(artd-6,vd-5.3)-amt*4
 # fat fillets bridge the small valleys in the muscle, leaving vessels exposed
 reach=3.5*amt+.12
 top=np.minimum(heart-reach,np.maximum(heart-6.4,1.8-vess))
 top=np.maximum(top,heart-6.8)
 fat=np.maximum(top,base+.5)-.38*noise(2.4)
 fat=np.maximum(fat,-heart-1.6)
 fat=nd.gaussian_filter(fat,.84)
 exterior=nd.gaussian_filter(np.minimum(heart,fat),1.25)
 np.savez('grid.npz',ex=exterior,heart=heart,vd=vess,fat=fat)
if __name__=='__main__':
 if not os.path.exists('grid.npz'):envelope()
 v=np.load('grid.npz')
 for key in ['ex','fat']:
  m=surface(v[key])
  m.export(key+'.ply')
  print(key,len(m.vertices),m.volume,m.area)
