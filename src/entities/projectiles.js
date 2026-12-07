/* Projectile ownership and deterministic GPU-resource cleanup. */
export function createProjectileSystem(context = {}) {
  const {
    scene = null,
    sharedGeometry = [],
    sharedMaterials = []
  } = context;
  const sharedGeometrySet = new Set(sharedGeometry);
  const sharedMaterialSet = new Set(sharedMaterials);
  const owned = new Set();

  function disposeMaterial(material) {
    if (!material) return;
    if (Array.isArray(material)) {
      for (const entry of material) disposeMaterial(entry);
      return;
    }
    if (!sharedMaterialSet.has(material) && typeof material.dispose === 'function') {
      material.dispose();
    }
  }

  function disposeProjectile(projectile) {
    if (!projectile || typeof projectile !== 'object') return false;
    const mesh = projectile.mesh || projectile.m || projectile.group || null;
    if (mesh) {
      if (scene && typeof scene.remove === 'function') scene.remove(mesh);
      if (mesh.geometry && !sharedGeometrySet.has(mesh.geometry) &&
          typeof mesh.geometry.dispose === 'function') {
        mesh.geometry.dispose();
      }
      disposeMaterial(mesh.material);
      if (typeof mesh.traverse === 'function') {
        mesh.traverse(child => {
          if (child === mesh) return;
          if (child.geometry && !sharedGeometrySet.has(child.geometry) &&
              typeof child.geometry.dispose === 'function') child.geometry.dispose();
          disposeMaterial(child.material);
        });
      }
    }
    if (Object.prototype.hasOwnProperty.call(projectile,'mesh')) projectile.mesh = null;
    if (Object.prototype.hasOwnProperty.call(projectile,'m')) projectile.m = null;
    if (Object.prototype.hasOwnProperty.call(projectile,'group')) projectile.group = null;
    owned.delete(projectile);
    return !!mesh;
  }

  function track(projectile) {
    if (projectile && typeof projectile === 'object') owned.add(projectile);
    return projectile;
  }

  function disposeAll(projectiles = owned) {
    const list = Array.from(projectiles || []);
    for (const projectile of list) disposeProjectile(projectile);
    if (projectiles === owned) owned.clear();
    return list.length;
  }

  return {
    track,
    disposeProjectile,
    disposeAll,
    diagnostics:() => ({owned:owned.size})
  };
}
