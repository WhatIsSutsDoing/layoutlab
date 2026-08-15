import { useDesign } from '../store/designStore.js';
import { itemById } from '../data/catalog.js';
import { FLOORS, PAINTS, FABRICS } from '../data/materials.js';
import { dimsOf } from '../kernel/collision.js';
import { fmtFt, fmtMoney, wallLen, wallAngleDeg, wallFromAngle, r8, validateOpeningDimensions, validateOpeningPlacement } from '../kernel/geometry.js';

const HINTS = {
  select: 'Tap anything to edit it. Drag furniture to move it around — it turns green when it fits. Drag empty space to pan. Hold Shift while dragging to select several items.',
  wall: 'Click and drag to draw a wall. Walls join up automatically — click the little circle to finish.',
  door: 'Tap any wall to add a door, then drag it along the wall to position it.',
  window: 'Tap any wall to add a window, then drag it where you like.',
  floor: 'Choose a floor below, then tap a room to apply it.',
  wallpaint: 'Pick a color below, then tap a wall to paint it.',
  erase: 'Tap anything to remove it. Changed your mind? Just hit undo!',
  place: 'Tap your room to drop it in. Press R to turn it. Green means it fits!',
};

export default function Inspector() {
  const s = useDesign();
  const sel = s.selected;
  
  // Support both old 'selected' field and new 'selectedIds' array
  const f = sel?.kind === 'furniture' ? s.furniture.find(x => x.id === sel.id) : 
            s.selectedIds.length === 1 ? s.furniture.find(x => x.id === s.selectedIds[0]) : null;
  const wall = sel?.kind === 'wall' ? s.walls.find(x => x.id === sel.id) : null;
  const room = sel?.kind === 'room' ? s.rooms.find(x => x.id === sel.id) : null;
  const opening = sel?.kind === 'opening' ? s.walls.find(w => w.id === sel.wallId)?.openings.find(o => o.id === sel.id) : null;
  const openingWall = sel?.kind === 'opening' ? s.walls.find(w => w.id === sel.wallId) : null;
  const item = f ? itemById(f.itemId) : null;
  const dd = f ? dimsOf(f) : null;
  
  // Multi-select info
  const multiSelected = s.selectedIds.length > 1;
  const selectedFurniture = s.selectedIds.map(id => s.furniture.find(x => x.id === id)).filter(Boolean);
  
  // Validation for opening
  const openingError = opening && openingWall ? validateOpeningPlacement(opening, openingWall, openingWall.openings || []) : null;
  const openingWarnings = opening ? validateOpeningDimensions(opening) : [];

  return (
    <div className="inspector">
      {multiSelected && (
        <>
          <div className="panel-title">{selectedFurniture.length} items selected</div>
          <div className="multi-select-info">
            <p>Move furniture together. Press R to rotate, Delete to remove.</p>
          </div>
          <div className="row">
            <button className="btn" onClick={() => { s.commit(); s.duplicateFurniture(s.selectedIds, 2, 2); }}>📋 Duplicate</button>
            <button className="btn" onClick={() => { s.commit(); s.groupFurniture(s.selectedIds); }}>🔗 Group</button>
          </div>
          <div className="row">
            <button className="btn danger" onClick={() => { s.commit(); s.deleteMultipleFurniture(s.selectedIds); s.clearSelection(); }}>Remove all</button>
          </div>
        </>
      )}

      {item && !multiSelected && (
        <>
          <div className="panel-title">{item.name}</div>
          <div className="dims">
            <div>Width<b>{fmtFt(dd.w)}</b></div>
            <div>Depth<b>{fmtFt(dd.d)}</b></div>
            <div>Height<b>{fmtFt(item.h * (f.sw ?? 1))}</b></div>
          </div>
          <div className="price">Estimated price<b>{fmtMoney(item.price)}</b></div>

          <div className="swatch-label">Size</div>
          <div className="sizectl">
            <label>
              <span>W</span>
              <input type="range" min="0.5" max="2" step="0.05" value={f.sw ?? 1}
                onPointerDown={() => s.commit()}
                onChange={e => s.resizeFurniture(f.id, +e.target.value, f.sd ?? 1)} />
              <b>{fmtFt(item.w * (f.sw ?? 1))}</b>
            </label>
            <label>
              <span>D</span>
              <input type="range" min="0.5" max="2" step="0.05" value={f.sd ?? 1}
                onPointerDown={() => s.commit()}
                onChange={e => s.resizeFurniture(f.id, f.sw ?? 1, +e.target.value)} />
              <b>{fmtFt(item.d * (f.sd ?? 1))}</b>
            </label>
          </div>
          {((f.sw ?? 1) !== 1 || (f.sd ?? 1) !== 1) && (
            <button className="btn tiny" onClick={() => { s.commit(); s.resizeFurniture(f.id, 1, 1); }}>Reset size</button>
          )}

          <div className="swatch-label">Colour</div>
          <div className="swatches">
            {FABRICS.map(c => (
              <button key={c.hex} className={`swatch ${(f.tint || item.color) === c.hex ? 'on' : ''}`}
                style={{ background: c.hex }} title={c.name}
                onClick={() => { s.commit(); s.tintFurniture(f.id, c.hex); }} />
            ))}
            <label className="colorwell" title="Custom colour">
              <input type="color" value={f.tint || item.color}
                onFocus={() => s.commit()}
                onChange={e => s.tintFurniture(f.id, e.target.value)}
                aria-label="Custom colour" />
            </label>
            {f.tint && (
              <button className="btn tiny" onClick={() => { s.commit(); s.tintFurniture(f.id, null); }}>Reset</button>
            )}
          </div>

          <div className="row">
            <button className="btn" onClick={() => { s.commit(); s.updateFurniture(f.id, { rotDeg: (f.rotDeg + 45) % 360 }); }}>↻ Rotate</button>
            <button className="btn" onClick={() => { s.commit(); s.duplicateFurniture([f.id], 2, 2); }}>📋 Duplicate</button>
          </div>
          <div className="row">
            <button className="btn danger" onClick={() => { s.commit(); s.deleteFurniture(f.id); s.select(null); }}>Remove</button>
          </div>
        </>
      )}

      {wall && (
        <>
          <div className="panel-title">Wall · {fmtFt(wallLen(wall))} long</div>
          
          <div className="swatch-label">Dimensions</div>
          <div className="sizectl">
            <label>
              <span>Length</span>
              <input type="number" min="0.5" step="0.25" value={r8(wallLen(wall))}
                onPointerDown={() => s.commit()}
                onChange={e => {
                  const newLen = Math.max(0.5, +e.target.value || wallLen(wall));
                  const b = wallFromAngle(wall.a, newLen, wallAngleDeg(wall));
                  s.updateWall(wall.id, { b: [r8(b[0]), r8(b[1])] });
                }} />
              <b>{fmtFt(wallLen(wall))}</b>
            </label>
            <label>
              <span>Angle</span>
              <input type="number" min="0" max="360" step="5" value={Math.round(wallAngleDeg(wall))}
                onPointerDown={() => s.commit()}
                onChange={e => {
                  const newAngle = (+e.target.value || 0) % 360;
                  const b = wallFromAngle(wall.a, wallLen(wall), newAngle);
                  s.updateWall(wall.id, { b: [r8(b[0]), r8(b[1])] });
                }} />
              <b>{Math.round(wallAngleDeg(wall))}°</b>
            </label>
          </div>

          <div className="swatch-label">Wall color</div>
          <div className="swatches">
            {PAINTS.map(p => (
              <button key={p.id} className={`swatch ${s.wallMaterials[wall.id] === p.id ? 'on' : ''}`}
                style={{ background: p.color }} title={`${p.name} · ${fmtMoney(p.pricePerSqFt)}/sq ft`}
                onClick={() => { s.commit(); s.paintWall(wall.id, p.id); s.setWallMat(p.id); }} />
            ))}
          </div>
          <div className="row">
            <button className="btn danger" onClick={() => { s.commit(); s.deleteWall(wall.id); s.select(null); }}>Remove wall</button>
          </div>
        </>
      )}

      {room && (
        <>
          <div className="panel-title">Room · {Math.round(room.area)} sq ft</div>
          <div className="swatch-label">Floor finish</div>
          <div className="swatches">
            {FLOORS.map(m => (
              <button key={m.id} className={`swatch ${s.roomMaterials[room.id] === m.id ? 'on' : ''}`}
                style={{ background: m.base }} title={`${m.name} · ${fmtMoney(m.pricePerSqFt)}/sq ft`}
                onClick={() => { s.commit(); s.paintRoom(room.id, m.id); s.setFloorMat(m.id); }} />
            ))}
          </div>
        </>
      )}

      {opening && openingWall && (
        <>
          <div className="panel-title">{opening.type === 'door' ? '🚪 Door' : '🪟 Window'} · {fmtFt(opening.width)} wide</div>
          
          {openingError && (
            <div className="alert error">
              <strong>Error:</strong> {openingError}
            </div>
          )}
          {openingWarnings.length > 0 && (
            <div className="alert warning">
              <strong>Warnings:</strong>
              <ul>
                {openingWarnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
          )}

          <div className="swatch-label">Dimensions</div>
          <div className="sizectl">
            <label>
              <span>Width</span>
              <input type="number" min="1" max={wallLen(openingWall)} step="0.25" value={r8(opening.width)}
                onPointerDown={() => s.commit()}
                onChange={e => s.updateOpening(openingWall.id, opening.id, { width: Math.max(1, +e.target.value || opening.width) })} />
              <b>{fmtFt(opening.width)}</b>
            </label>
            <label>
              <span>Height</span>
              <input type="number" min="1" max="8" step="0.25" value={r8(opening.height)}
                onPointerDown={() => s.commit()}
                onChange={e => s.updateOpening(openingWall.id, opening.id, { height: Math.max(1, +e.target.value || opening.height) })} />
              <b>{fmtFt(opening.height)}</b>
            </label>
          </div>

          <div className="swatch-label">Position</div>
          <div className="sizectl">
            <label>
              <span>Offset</span>
              <input type="number" min="0" max={wallLen(openingWall)} step="0.25" value={r8(opening.offset)}
                onPointerDown={() => s.commit()}
                onChange={e => s.updateOpening(openingWall.id, opening.id, { offset: Math.max(0, +e.target.value || opening.offset) })} />
              <b>{fmtFt(opening.offset)}</b>
            </label>
          </div>

          {opening.type === 'door' && (
            <>
              <div className="swatch-label">Swing Direction</div>
              <div className="row">
                {['left', 'right'].map(dir => (
                  <button key={dir} className={`btn ${(opening.swing || 'right') === dir ? 'on' : ''}`}
                    onClick={() => { s.commit(); s.updateOpening(openingWall.id, opening.id, { swing: dir }); }}>
                    {dir === 'left' ? '↙ Left' : 'Right ↘'}
                  </button>
                ))}
              </div>
            </>
          )}

          {opening.type === 'window' && (
            <>
              <div className="swatch-label">Sill Height</div>
              <div className="sizectl">
                <label>
                  <span>From floor</span>
                  <input type="number" min="0.5" max="6" step="0.25" value={r8(opening.sill ?? 3)}
                    onPointerDown={() => s.commit()}
                    onChange={e => s.updateOpening(openingWall.id, opening.id, { sill: Math.max(0.5, +e.target.value || 3) })} />
                  <b>{fmtFt(opening.sill ?? 3)}</b>
                </label>
              </div>
            </>
          )}

          <div className="row">
            <button className="btn danger" onClick={() => { s.commit(); s.deleteOpening(openingWall.id, opening.id); s.select(null); }}>Delete opening</button>
          </div>
        </>
      )}

      {!sel && (
        <>
          {(s.tool === 'floor' || s.tool === 'wallpaint') && (
            <>
              <div className="swatch-label">{s.tool === 'floor' ? 'Floor finish' : 'Wall color'}</div>
              <div className="swatches">
                {(s.tool === 'floor' ? FLOORS : PAINTS).map(m => (
                  <button key={m.id} className="swatch" style={{ background: m.base ?? m.color }} title={m.name}
                    onClick={() => (s.tool === 'floor' ? s.setFloorMat(m.id) : s.setWallMat(m.id))} />
                ))}
              </div>
            </>
          )}
          <p className="hint">{HINTS[s.tool]}</p>
          <div className="stats mono">
            {s.rooms.length} rooms · {s.walls.length} walls · {s.furniture.length} items
          </div>
        </>
      )}
    </div>
  );
}