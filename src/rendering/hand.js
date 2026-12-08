/* First-person hand and held-item viewmodel. */
export function classifyHeldItem(id, it, { IT, isBlockItem }) {
  if (isBlockItem(id)) return 'block';
  if (it.tool) return it.tool === 'sword' ? 'sword' : 'tool';
  if (it.fishing) return 'fishing';
  if (it.bow) return 'bow';
  if (it.shield) return 'shield';
  if (it.potion || it.xpBottle) return 'bottle';
  if (it.armor !== undefined) return 'armor';
  if (it.food !== undefined) return 'food';
  if (id === IT.EXPLORER_MAP || id === IT.QUEST_MEDAL || id === IT.VILLAGE_CREST) return 'paper';
  if (id === IT.SADDLE || id === IT.BUCKET || id === IT.BUCKET_W || id === IT.BUCKET_L || id === IT.BOWL) return 'utility';
  if (id === IT.ANCIENT_RELIC || id === IT.WARDEN_TROPHY || id === IT.WARDEN_CORE || id === IT.TOTEM) return 'relic';
  return 'material';
}

export function createHandSystem(context) {
  const {
    THREE, handScene, solidMat, planeGeo,
    itemMat, blockGeo, items, ID, IT, isBlockItem
  } = context;
  if (!THREE || !handScene || typeof itemMat !== 'function' ||
      typeof blockGeo !== 'function' || typeof isBlockItem !== 'function') {
    throw new TypeError('Hand system requires THREE, handScene and item/block geometry services');
  }

  const armGeo = new THREE.BoxGeometry(.3,.3,.8);
  const armMat = new THREE.MeshBasicMaterial({color:0xc89268});
  const handGripGeo = new THREE.BoxGeometry(.16,.14,.12);
  const handGripMat = new THREE.MeshBasicMaterial({color:0xc89268});
  const torchHandleGeo = new THREE.BoxGeometry(.055,.34,.055);
  const torchFlameGeo = new THREE.BoxGeometry(.105,.14,.085);
  const torchCoreGeo = new THREE.BoxGeometry(.052,.085,.052);
  const torchHandleMat = new THREE.MeshBasicMaterial({color:0x80502b});
  const torchFlameMat = new THREE.MeshBasicMaterial({color:0xff7a18});
  const torchCoreMat = new THREE.MeshBasicMaterial({color:0xffe36a});

  function makeTorchViewModel() {
    const root = new THREE.Group();
    const handle = new THREE.Mesh(torchHandleGeo,torchHandleMat);
    handle.position.set(0,-.035,0);
    const flame = new THREE.Mesh(torchFlameGeo,torchFlameMat);
    flame.position.set(0,.19,0);
    const core = new THREE.Mesh(torchCoreGeo,torchCoreMat);
    core.position.set(0,.205,-.006);
    root.add(handle); root.add(flame); root.add(core);
    return root;
  }

  const hand = new THREE.Group();
  handScene.add(hand);
  let handMesh = null, handGripMesh = null, handId = -2;
  const handL = new THREE.Group();
  handScene.add(handL);
  let handLMesh = null, handLId = -2, handLSw = 0;

  function setHandL(id) {
    if (id === handLId) return;
    handLId = id; handLSw = 1;
    if (handLMesh) { handL.remove(handLMesh); handLMesh = null; }
    if (!id) return;
    // v6.1: only torches and shields are rendered in the offhand.
    if (id !== ID.TORCH && !(items[id] && items[id].shield)) return;
    if (id === ID.TORCH) {
      handLMesh = makeTorchViewModel();
      handLMesh.rotation.set(.08,-.18,.06);
      handLMesh.scale.set(.68,.72,.7);
      handLMesh.position.set(0,.09,-.055);
    } else if (isBlockItem(id)) {
      handLMesh = new THREE.Mesh(blockGeo(id),solidMat);
      handLMesh.rotation.set(.25,-.6,0);
      handLMesh.scale.set(.45,.45,.45);
    } else {
      handLMesh = new THREE.Mesh(planeGeo,itemMat(id));
      handLMesh.scale.set(.85,.95,1);
      handLMesh.rotation.set(.15,.35,-.25);
      handLMesh.position.set(0,.02,.05);
    }
    handL.add(handLMesh);
  }

  function heldItemClass(id,it) {
    return classifyHeldItem(id,it,{IT,isBlockItem});
  }

  function setHand(id) {
    if (id === handId) return;
    handId = id;
    if (handMesh) { hand.remove(handMesh); handMesh = null; }
    if (handGripMesh) { hand.remove(handGripMesh); handGripMesh = null; }
    if (!id) {
      handMesh = new THREE.Mesh(armGeo,armMat);
      handMesh.rotation.set(.3,-.3,0);
      handMesh.position.set(.1,-.15,.15);
    } else if (id === ID.TORCH) {
      handMesh = makeTorchViewModel();
      const sx=.78,sy=.78,px=.02,py=.15,pz=-.035;
      handMesh.userData.handClass='torch';
      handMesh.userData.baseHandScale=[sx,sy];
      handMesh.userData.baseHandPosition=[px,py,pz];
      handMesh.scale.set(sx,sy,1);
      handMesh.rotation.set(.04,-.08,.06);
      handMesh.position.set(px,py,pz);
      handGripMesh = new THREE.Mesh(handGripGeo,handGripMat);
      handGripMesh.userData.baseHandPosition=[.02,-.075,.035];
      handGripMesh.position.set(.02,-.075,.035);
      handGripMesh.rotation.set(.08,0,.08);
    } else if (isBlockItem(id)) {
      handMesh = new THREE.Mesh(blockGeo(id),solidMat);
      handMesh.rotation.set(.35,.55,.12);
      handMesh.scale.set(.42,.42,.42);
      handMesh.position.set(.02,-.02,-.02);
      handMesh.userData.handClass='block';
    } else {
      handMesh = new THREE.Mesh(planeGeo,itemMat(id));
      const it = items[id] || {}, kind = heldItemClass(id,it);
      let sx=.62,sy=.62,rx=.08,ry=-.16,rz=.24,px=.02,py=-.12,pz=0;
      switch (kind) {
        case 'tool':
          sx=.78;sy=.78;rx=-.08;ry=-.12;rz=.88;px=.02;py=.26;pz=-.02;break;
        case 'sword':
          sx=.82;sy=.82;rx=-.04;ry=-.08;rz=(id===IT.HERO_BLADE||id===IT.WARDEN_BLADE)?.02:.88;
          px=.02;py=(id===IT.HERO_BLADE||id===IT.WARDEN_BLADE)?.23:.27;pz=-.02;break;
        case 'bow':
          sx=.84;sy=.88;rx=.08;ry=-.25;rz=-.12;px=.02;py=.14;pz=.02;break;
        case 'fishing':
          sx=.9;sy=.98;rx=.12;ry=-.12;rz=.82;px=.03;py=.28;pz=0;break;
        case 'shield':
          sx=.82;sy=.9;rx=.1;ry=-.25;rz=.12;px=.03;py=.12;pz=.05;break;
        case 'bottle':
          sx=.62;sy=.76;rx=.02;ry=-.12;rz=.02;px=.04;py=-.08;pz=.02;break;
        case 'food':
          sx=.64;sy=.64;rx=.24;ry=-.2;rz=.56;px=.05;py=-.13;pz=.01;break;
        case 'armor':
          sx=.72;sy=.72;rx=.16;ry=-.2;rz=.34;px=.03;py=-.12;pz=.02;break;
        case 'paper':
          sx=.76;sy=.7;rx=-.08;ry=.08;rz=-.28;px=.02;py=-.12;pz=.03;break;
        case 'utility':
          sx=.7;sy=.74;rx=.18;ry=-.22;rz=.18;px=.04;py=-.1;pz=.02;break;
        case 'relic':
          sx=.68;sy=.68;rx=.1;ry=-.18;rz=.38;px=.04;py=-.12;pz=.02;break;
        default:
          sx=.58;sy=.58;rx=.1;ry=-.16;rz=.28;px=.04;py=-.14;pz=.02;break;
      }
      handMesh.userData.handClass=kind;
      handMesh.scale.set(sx,sy,1);
      handMesh.userData.baseHandScale=[sx,sy];
      handMesh.userData.baseHandPosition=[px,py,pz];
      handMesh.rotation.set(rx,ry,rz);
      handMesh.position.set(px,py,pz);
      if (it.tool || it.fishing) {
        handGripMesh = new THREE.Mesh(handGripGeo,handGripMat);
        handGripMesh.userData.baseHandPosition=[.05,it.fishing?-.14:-.09,.12];
        handGripMesh.position.set(.05,it.fishing?-.14:-.09,.12);
        handGripMesh.rotation.set(.12,0,.12);
      }
    }
    hand.add(handMesh);
    if (handGripMesh) hand.add(handGripMesh);
  }

  function resetMainHand() { handId = -2; }
  function resetOffhand() { handLId = -2; }
  function advanceOffhandTransition(deltaSeconds) {
    handLSw = Math.max(0, handLSw - Math.max(0,deltaSeconds) * 4.5);
    return handLSw;
  }
  return {
    hand, handL, setHand, setHandL, heldItemClass,
    resetMainHand, resetOffhand, advanceOffhandTransition,
    get handMesh() { return handMesh; },
    get handGripMesh() { return handGripMesh; },
    get offhandTransition() { return handLSw; },
    makeTorchViewModel
  };
}
