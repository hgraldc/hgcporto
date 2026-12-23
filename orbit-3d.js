(() => {
  const fontFamily = 'Consolas, "Courier New", monospace';

  function makeTexture(three, code, color, fontSize) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const font = `650 ${fontSize}px ${fontFamily}`;
    context.font = font;
    const width = Math.ceil(context.measureText(code).width + 22);
    const height = fontSize + 17;
    canvas.width = width * 3;
    canvas.height = height * 3;
    context.scale(3, 3);

    const face = context.createLinearGradient(0, 0, width, height);
    face.addColorStop(0, "#30243c");
    face.addColorStop(1, "#181520");
    context.fillStyle = face;
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.beginPath();
    if (context.roundRect) context.roundRect(1, 1, width - 2, height - 2, 6);
    else context.rect(1, 1, width - 2, height - 2);
    context.fill();
    context.stroke();

    context.font = font;
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(code, width / 2, height / 2 + 0.5);

    const texture = new three.CanvasTexture(canvas);
    texture.colorSpace = three.SRGBColorSpace;
    texture.anisotropy = 2;
    return { texture, width, height };
  }

  window.createPortfolioOrbit3D = (
    snippets,
    outputContexts,
    getLayerOpacities,
  ) => {
    const three = window.THREE;
    if (!three) return null;

    const canvas = document.createElement("canvas");
    const options = {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: true,
    };
    const gl =
      canvas.getContext("webgl2", options) ??
      canvas.getContext("webgl", options);
    if (!gl) return null;

    let renderer;
    try {
      renderer = new three.WebGLRenderer({ ...options, canvas, context: gl });
    } catch {
      return null;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = three.SRGBColorSpace;

    const scenes = [new three.Scene(), new three.Scene()];
    const camera = new three.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.z = 9;
    const geometry = new three.PlaneGeometry(1, 1);
    const cards = snippets.map(([code, color]) => ({
      code,
      color,
      meshes: scenes.map((scene) => {
        const material = new three.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          side: three.DoubleSide,
        });
        const mesh = new three.Mesh(geometry, material);
        scene.add(mesh);
        return mesh;
      }),
    }));
    let width = 1;
    let height = 1;
    let labelFont = 0;
    let lost = false;
    let fieldWidth = 1;
    let fieldHeight = 1;
    let pixelRadius = 0;

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      lost = false;
    });

    function resize(nextWidth, nextHeight, density) {
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(density, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      fieldHeight =
        2 *
        camera.position.z *
        Math.tan(three.MathUtils.degToRad(camera.fov / 2));
      fieldWidth = fieldHeight * camera.aspect;

      const fontSize = Math.max(8, Math.min(14, Math.round(width / 43)));
      if (fontSize !== labelFont) {
        labelFont = fontSize;
        for (const card of cards) {
          card.label?.texture.dispose();
          card.label = makeTexture(three, card.code, card.color, fontSize);
          for (const mesh of card.meshes) {
            mesh.material.map = card.label.texture;
            mesh.material.needsUpdate = true;
          }
        }
      }
      const allowance =
        Math.max(...cards.map((card) => card.label.width)) * 0.58 + 13;
      pixelRadius = Math.max(
        0,
        Math.min(width * 0.31, width * 0.45 - allowance),
      );
    }

    function paint(rotation, { x, y }) {
      if (lost) return false;

      cards.forEach((card, index) => {
        const angle = rotation + (Math.PI * 2 * index) / cards.length;
        const depth = Math.sin(angle);
        const side = Math.cos(angle);
        const [back, front] = getLayerOpacities(depth);
        const widthInWorld = (card.label.width / width) * fieldWidth;
        const heightInWorld = (card.label.height / height) * fieldHeight;

        card.meshes.forEach((mesh, layer) => {
          const opacity = layer === 0 ? back : front;
          mesh.visible = opacity > 0;
          if (!mesh.visible) return;

          mesh.position.set(
            fieldWidth * (0.049 + (side * pixelRadius) / width),
            fieldHeight * (-0.147 - depth * 0.129 + side * 0.085),
            depth * 1.07,
          );
          mesh.rotation.set(
            -0.11 - depth * 0.16 - y * 0.29,
            side * 0.5 + x * 0.42,
            -side * 0.12 + x * 0.07,
          );
          mesh.scale.set(widthInWorld, heightInWorld, 1);
          mesh.material.opacity = opacity;
          mesh.renderOrder = Math.round(depth * 1000);
        });
      });

      scenes.forEach((scene, index) => {
        renderer.render(scene, camera);
        outputContexts[index].drawImage(canvas, 0, 0, width, height);
      });
      return true;
    }

    return { resize, paint };
  };
})();
