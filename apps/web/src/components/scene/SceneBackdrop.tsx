import { useState } from 'react';
import './sceneBackdrop.css';

export type SceneName = 'plaza' | 'mesa' | 'barrio' | 'balcon' | 'despacho' | 'estudio';

/** Full-bleed scene behind a screen, darker when quiet. The one in view stays until the next has loaded. */
export function SceneBackdrop({ scene, quiet = false }: { scene: SceneName; quiet?: boolean }) {
  const [requested, setRequested] = useState<SceneName[]>([scene]);
  const [loaded, setLoaded] = useState<SceneName[]>([]);
  const [visible, setVisible] = useState(scene);
  if (!requested.includes(scene)) setRequested([...requested, scene]);
  if (visible !== scene && loaded.includes(scene)) setVisible(scene);

  return (
    <div className="scene-backdrop" data-quiet={quiet} aria-hidden="true">
      {requested.map((name) => (
        <picture key={name} data-visible={name === visible}>
          <source media="(max-width: 899px)" srcSet={`/scenes/${name}-tall.webp`} />
          <img
            src={`/scenes/${name}-wide.webp`}
            alt=""
            decoding="async"
            onLoad={() => setLoaded((names) => [...names, name])}
          />
        </picture>
      ))}
    </div>
  );
}
