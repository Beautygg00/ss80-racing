import trimesh as tr,glob,numpy as np
for n,pattern in enumerate(['02_G*/Bal*/geremia_clean_unrigged.glb','03_CZ*/cz_clean_unrigged.glb']):
 m=tr.load_scene(glob.glob('/Users/geremia/Desktop/Enter*/Archiv*/'+pattern)[0]).to_geometry()
 y0=m.extents[1]*[.859,.838][n]
 m.update_faces(m.triangles[:,:,1].max(axis=1)>y0);m.remove_unreferenced_vertices()
 m.apply_translation(-m.bounds.mean(0));m.apply_scale(1.05/m.extents[1])
 m.visual.material.baseColorTexture.convert('RGB').save('public/head%d.jpg'%n,quality=96)
 with open('public/head%d.bin'%n,'wb') as f:
  np.array([len(m.vertices)],'<u4').tofile(f)
  for a in [m.vertices,m.vertex_normals,m.visual.uv]:np.asarray(a,'<f4').tofile(f)
  np.asarray(m.faces,'<u4').tofile(f)
 print(m,m.bounds)
