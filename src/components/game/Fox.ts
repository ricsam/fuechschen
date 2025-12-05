import * as THREE from "three";

interface FoxCustomization {
  gloves: string;
  cap: string;
  shirt: string;
}

export class Fox {
  public group: THREE.Group;
  private body: THREE.Mesh;
  private head: THREE.Mesh;
  private leftEar: THREE.Mesh;
  private rightEar: THREE.Mesh;
  private snout: THREE.Mesh;
  private leftArm: THREE.Mesh;
  private rightArm: THREE.Mesh;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private tail: THREE.Mesh;
  private shirt: THREE.Mesh;
  private cap: THREE.Mesh;
  private leftGlove: THREE.Mesh;
  private rightGlove: THREE.Mesh;
  private leftShoe: THREE.Mesh;
  private rightShoe: THREE.Mesh;
  private animationTime: number = 0;

  constructor(customization: FoxCustomization) {
    this.group = new THREE.Group();

    // Body (torso) - orange capsule
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.6, 8, 16);
    const foxOrange = new THREE.MeshStandardMaterial({ color: 0xff6b35 });
    this.body = new THREE.Mesh(bodyGeometry, foxOrange);
    this.body.position.y = 1;
    this.group.add(this.body);

    // Head - orange sphere
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    this.head = new THREE.Mesh(headGeometry, foxOrange);
    this.head.position.y = 1.6;
    this.group.add(this.head);

    // Ears - orange cones
    const earGeometry = new THREE.ConeGeometry(0.1, 0.3, 8);
    this.leftEar = new THREE.Mesh(earGeometry, foxOrange);
    this.leftEar.position.set(-0.15, 1.85, 0);
    this.group.add(this.leftEar);

    this.rightEar = new THREE.Mesh(earGeometry, foxOrange);
    this.rightEar.position.set(0.15, 1.85, 0);
    this.group.add(this.rightEar);

    // Snout - light orange sphere
    const snoutGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const lightOrange = new THREE.MeshStandardMaterial({ color: 0xffb399 });
    this.snout = new THREE.Mesh(snoutGeometry, lightOrange);
    this.snout.position.set(0, 1.55, 0.2);
    this.group.add(this.snout);

    // Eyes - black spheres
    const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const blackMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeometry, blackMaterial);
    leftEye.position.set(-0.1, 1.65, 0.2);
    this.group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, blackMaterial);
    rightEye.position.set(0.1, 1.65, 0.2);
    this.group.add(rightEye);

    // Arms - orange capsules
    const armGeometry = new THREE.CapsuleGeometry(0.08, 0.4, 4, 8);
    this.leftArm = new THREE.Mesh(armGeometry, foxOrange);
    this.leftArm.position.set(-0.35, 1, 0);
    this.leftArm.rotation.z = Math.PI / 6;
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeometry, foxOrange);
    this.rightArm.position.set(0.35, 1, 0);
    this.rightArm.rotation.z = -Math.PI / 6;
    this.group.add(this.rightArm);

    // Legs - orange capsules
    const legGeometry = new THREE.CapsuleGeometry(0.1, 0.5, 4, 8);
    this.leftLeg = new THREE.Mesh(legGeometry, foxOrange);
    this.leftLeg.position.set(-0.15, 0.45, 0);
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeometry, foxOrange);
    this.rightLeg.position.set(0.15, 0.45, 0);
    this.group.add(this.rightLeg);

    // Tail - orange cone
    const tailGeometry = new THREE.ConeGeometry(0.15, 0.8, 8);
    this.tail = new THREE.Mesh(tailGeometry, foxOrange);
    this.tail.position.set(0, 1, -0.4);
    this.tail.rotation.x = Math.PI / 2;
    this.group.add(this.tail);

    // Shirt - customizable
    const shirtGeometry = new THREE.CylinderGeometry(0.32, 0.32, 0.5, 16);
    const shirtColor = this.getShirtColor(customization.shirt);
    this.shirt = new THREE.Mesh(shirtGeometry, new THREE.MeshStandardMaterial({ color: shirtColor }));
    this.shirt.position.y = 1.1;
    this.group.add(this.shirt);

    // Cap - customizable
    const capGeometry = new THREE.ConeGeometry(0.3, 0.2, 16);
    const capColor = this.getCapColor(customization.cap);
    this.cap = new THREE.Mesh(capGeometry, new THREE.MeshStandardMaterial({ color: capColor }));
    this.cap.position.y = 1.85;
    this.group.add(this.cap);

    // Gloves - customizable
    const gloveGeometry = new THREE.SphereGeometry(0.12, 8, 8);
    const gloveColor = this.getGloveColor(customization.gloves);
    const gloveMaterial = new THREE.MeshStandardMaterial({ color: gloveColor });
    
    this.leftGlove = new THREE.Mesh(gloveGeometry, gloveMaterial);
    this.leftGlove.position.set(-0.35, 0.7, 0);
    this.group.add(this.leftGlove);

    this.rightGlove = new THREE.Mesh(gloveGeometry, gloveMaterial);
    this.rightGlove.position.set(0.35, 0.7, 0);
    this.group.add(this.rightGlove);

    // Shoes - blue boxes
    const shoeGeometry = new THREE.BoxGeometry(0.15, 0.1, 0.25);
    const shoeMaterial = new THREE.MeshStandardMaterial({ color: 0x3366ff });
    
    this.leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    this.leftShoe.position.set(-0.15, 0.15, 0.05);
    this.group.add(this.leftShoe);

    this.rightShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    this.rightShoe.position.set(0.15, 0.15, 0.05);
    this.group.add(this.rightShoe);
  }

  private getShirtColor(shirt: string): number {
    const colors: { [key: string]: number } = {
      default: 0x4169e1, // royal blue
      red: 0xff0000,
      green: 0x00ff00,
      blue: 0x0000ff,
      yellow: 0xffff00,
      purple: 0x800080,
    };
    return colors[shirt] || colors.default;
  }

  private getCapColor(cap: string): number {
    const colors: { [key: string]: number } = {
      default: 0xff0000, // red
      blue: 0x0000ff,
      green: 0x00ff00,
      yellow: 0xffff00,
      black: 0x000000,
      white: 0xffffff,
    };
    return colors[cap] || colors.default;
  }

  private getGloveColor(gloves: string): number {
    const colors: { [key: string]: number } = {
      default: 0xffffff, // white
      red: 0xff0000,
      blue: 0x0000ff,
      black: 0x000000,
      yellow: 0xffff00,
    };
    return colors[gloves] || colors.default;
  }

  public updateAnimation(delta: number) {
    this.animationTime += delta * 5; // Animation speed

    // Running animation - oscillating legs
    this.leftLeg.rotation.x = Math.sin(this.animationTime) * 0.5;
    this.rightLeg.rotation.x = -Math.sin(this.animationTime) * 0.5;

    // Arms swing opposite to legs
    this.leftArm.rotation.x = -Math.sin(this.animationTime) * 0.3;
    this.rightArm.rotation.x = Math.sin(this.animationTime) * 0.3;

    // Body bobbing
    this.body.position.y = 1 + Math.abs(Math.sin(this.animationTime)) * 0.05;
    this.head.position.y = 1.6 + Math.abs(Math.sin(this.animationTime)) * 0.05;

    // Tail wagging
    this.tail.rotation.y = Math.sin(this.animationTime * 2) * 0.3;
  }

  public updateCustomization(customization: FoxCustomization) {
    (this.shirt.material as THREE.MeshStandardMaterial).color.setHex(
      this.getShirtColor(customization.shirt)
    );
    (this.cap.material as THREE.MeshStandardMaterial).color.setHex(
      this.getCapColor(customization.cap)
    );
    (this.leftGlove.material as THREE.MeshStandardMaterial).color.setHex(
      this.getGloveColor(customization.gloves)
    );
    (this.rightGlove.material as THREE.MeshStandardMaterial).color.setHex(
      this.getGloveColor(customization.gloves)
    );
  }
}
