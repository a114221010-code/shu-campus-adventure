export const GROUND_Y = 0.05;
export const PLAYER_RADIUS = 0.38;
export const PLAYER_HEIGHT = 2.16;
export const NPC_RADIUS = 0.30;

export function insideCampus(x, z, outline, radius = 0) {
 let inside = false;
 for (let i = 0; i < outline.length; i++) {
  const [ax, az] = outline[i];
  const [bx, bz] = outline[(i + 1) % outline.length];
  if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) inside = !inside;
  if (radius > 0) {
   const dx = bx - ax, dz = bz - az;
   const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
   if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < radius ** 2) return false;
  }
 }
 return inside;
}

function overlapsFootprint(x, z, radius, box) {
 const dx = Math.max(box.min.x - x, 0, x - box.max.x);
 const dz = Math.max(box.min.z - z, 0, z - box.max.z);
 return dx * dx + dz * dz < radius * radius;
}

export function canOccupy(outline, solids, x, y, z, radius, height) {
 return insideCampus(x, z, outline, radius) && !solids.some(box =>
  y + height > box.min.y + 0.001 && y < box.max.y - 0.001 && overlapsFootprint(x, z, radius, box));
}

export function stopVertical(solids, position, targetY, radius, height) {
 let y = Math.max(GROUND_Y, targetY);
 for (const box of solids) {
  if (!overlapsFootprint(position.x, position.z, radius, box)) continue;
  if (targetY < position.y && position.y >= box.max.y - 0.001 && y < box.max.y) y = box.max.y;
  if (targetY > position.y && position.y + height <= box.min.y + 0.001 && y + height > box.min.y) y = box.min.y - height;
 }
 return y;
}

export function moveHorizontal(position, dx, dz, occupies) {
 const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
 const stepX = dx / steps, stepZ = dz / steps;
 for (let i = 0; i < steps; i++) {
  const x = position.x + stepX, z = position.z + stepZ;
  if (occupies(x, position.y, position.z)) position.x = x;
  if (occupies(position.x, position.y, z)) position.z = z;
 }
}

export function cameraFraction(solids, origin, end) {
 let fraction = 1;
 for (const box of solids) {
  let enter = 0, exit = fraction;
  for (const axis of ['x', 'y', 'z']) {
   const start = origin[axis], delta = end[axis] - start;
   const min = box.min[axis] - 0.08, max = box.max[axis] + 0.08;
   if (Math.abs(delta) < 1e-8) {
    if (start < min || start > max) { enter = 1; exit = 0; break; }
    continue;
   }
   const near = (min - start) / delta, far = (max - start) / delta;
   enter = Math.max(enter, Math.min(near, far));
   exit = Math.min(exit, Math.max(near, far));
   if (enter > exit) break;
  }
  if (enter <= exit) fraction = Math.max(0, enter - 0.025);
 }
 return fraction;
}

export function patrolRoute(points, walkable) {
 const grid = new Map();
 const key = (x, z) => x + ',' + z;
 const open = (x, z) => {
  const id = key(x, z);
  if (!grid.has(id)) grid.set(id, walkable(x, z));
  return grid.get(id);
 };
 const segmentOpen = (a, b) => {
  const samples = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5));
  for (let i = 0; i <= samples; i++) {
   const t = i / samples;
   if (!walkable(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false;
  }
  return true;
 };
 const nearest = ([x, z]) => {
  let best, distance = Infinity;
  for (let ix = Math.round(x) - 4; ix <= Math.round(x) + 4; ix++) {
   for (let iz = Math.round(z) - 4; iz <= Math.round(z) + 4; iz++) {
    const d = (ix - x) ** 2 + (iz - z) ** 2;
    if (d < distance && open(ix, iz)) { best = [ix, iz]; distance = d; }
   }
  }
  return best;
 };
 const waypoints = points.map(nearest).filter(Boolean);
 const path = waypoints.slice(0, 1);
 for (const target of waypoints.slice(1)) {
  const start = path.at(-1);
  if (segmentOpen(start, target)) { path.push(target); continue; }
  const queue = [start], visited = new Map([[key(...start), null]]);
  const targetKey = key(...target);
  for (let i = 0; i < queue.length && !visited.has(targetKey); i++) {
   const [x, z] = queue[i];
   for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const next = [x + dx, z + dz], id = key(...next);
    if (visited.has(id) || !open(...next) || !segmentOpen(queue[i], next)) continue;
    queue.push(next);visited.set(id,queue[i]);
   }
  }
  if (!visited.has(targetKey)) continue;
  const detour = [];
  for (let point = target; point; point = visited.get(key(...point))) detour.push(point);
  for (const point of detour.reverse().slice(1)) path.push(point);
 }
 return path.filter((point,i)=>i===0||key(...point)!==key(...path[i-1]));
}
