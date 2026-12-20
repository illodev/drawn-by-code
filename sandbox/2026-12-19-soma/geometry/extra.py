from field import *
v=np.load('grid.npz')
h=v['heart'];d=v['vd']
def noise(scale):
 return nd.zoom(random.standard_normal(size=np.maximum(3,(shape/scale).astype(int))).astype('f'),shape/np.maximum(3,(shape/scale).astype(int)),order=3)
random=np.random.default_rng(515)
amp=noise(9)
reach=(.83+.58*amp+.33*noise(2.4))*np.clip(1.-(d-2)/6,0,1)
a=np.maximum(h-reach,d-4.6-1.4*amp)
a=np.maximum(a,-h-1.85)
a=nd.gaussian_filter(a,.7)
m=surface(a);print('fat',len(m.vertices),round(m.volume));m.export('fat.ply')
ex=nd.gaussian_filter(np.minimum(h,a),1.05);np.save('ex.npy',ex)
