import * as THREE from "three";

export class FoxDen {
  public group: THREE.Group;
  public position: THREE.Vector3;
  private glowRing: THREE.Mesh;
  private glowTime: number = 0;

  constructor() {
    this.group = new THREE.Group();
    this.position = new THREE.Vector3();

    // Create den hole
    const holeGeometry = new THREE.CircleGeometry(1, 32);
    const holeMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.9,
    });
    const hole = new THREE.Mesh(holeGeometry, holeMaterial);
    hole.rotation.x = -Math.PI / 2;
    hole.position.y = 0.01;
    this.group.add(hole);

    // Inner shadow circle (depth effect)
    const innerGeometry = new THREE.CircleGeometry(0.7, 32);
    const innerMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
    });
    const inner = new THREE.Mesh(innerGeometry, innerMaterial);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    this.group.add(inner);

    // Glowing ring
    const ringGeometry = new THREE.RingGeometry(0.9, 1.1, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b35,
      emissive: 0xff6b35,
      emissiveIntensity: 0.8,
    });
    this.glowRing = new THREE.Mesh(ringGeometry, ringMaterial);
    this.glowRing.rotation.x = -Math.PI / 2;
    this.glowRing.position.y = 0.03;
    this.group.add(this.glowRing);

    // Point light for glow effect
    const light = new THREE.PointLight(0xff6b35, 2, 5);
    light.position.y = 0.5;
    this.group.add(light);
  }

  public spawn(position: THREE.Vector3) {
    this.position.copy(position);
    this.group.position.copy(position);
    this.group.visible = true;
  }

  public update(delta: number) {
    // Animate glow
    this.glowTime += delta * 2;
    const intensity = 0.5 + Math.sin(this.glowTime) * 0.3;
    (this.glowRing.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
  }

  public isNear(foxPosition: THREE.Vector3): boolean {
    const distance = this.position.distanceTo(foxPosition);
    return distance < 3;
  }

  public canCashout(foxPosition: THREE.Vector3): boolean {
    const distance = this.position.distanceTo(foxPosition);
    return distance < 2;
  }
}
