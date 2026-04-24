import { useEffect, useRef } from 'react';
import Globe from 'globe.gl';

export default function BloodMoon() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize the Globe
    const world = (Globe as any)()(containerRef.current)
      .backgroundImageUrl('https://unpkg.com/three-globe/example/img/night-sky.png')
      .showAtmosphere(true)
      .atmosphereColor('#ff1100') // Deep fiery red atmosphere
      .atmosphereAltitude(0.25);

    // 1. Load the moon image, tint it purely red via Canvas, then feed it to Globe.gl
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw original grayscale moon
        ctx.drawImage(img, 0, 0);
        // Tint deeply red
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Feed tinted red texture to Globe
        world.globeImageUrl(canvas.toDataURL('image/jpeg'));
        // Feed original texture for 3D crater bumps
        world.bumpImageUrl(img.src);
      }
    };
    img.src = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg';

    // 2. Alter the built-in Three.js lights to enhance the red glow
    const colorInterval = setInterval(() => {
      const scene = world.scene();
      if (scene) {
        scene.children.forEach((obj: any) => {
          if (obj.type === 'DirectionalLight') {
            obj.color.set('#ff0000'); 
            obj.intensity = 4.0; 
          } else if (obj.type === 'AmbientLight') {
            obj.color.set('#ff4400'); 
            obj.intensity = 2.0;
          }
        });
      }
    }, 500);

    // Initial Setup and Camera
    world.controls().autoRotate = true;
    world.controls().autoRotateSpeed = 1.0;
    world.pointOfView({ altitude: 4.5 });

    // Handle Window Resize
    const handleResize = () => {
      world.width(window.innerWidth);
      world.height(window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Initial sizing
    handleResize();

    return () => {
      clearInterval(colorInterval);
      window.removeEventListener('resize', handleResize);
      // Clean up the DOM element
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full absolute inset-0" />;
}
