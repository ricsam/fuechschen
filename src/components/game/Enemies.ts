import * as THREE from "three";

export class Enemy {
  public group: THREE.Group;
  public active: boolean = false;
  public position: THREE.Vector3;
  private type: "hunter" | "eagle" | "furCollector";

  constructor(type: "hunter" | "eagle" | "furCollector") {
    this.type = type;
    this.group = new THREE.Group();
    this.position = new THREE.Vector3();
    
    this.createModel();
  }

  private createModel() {
    if (this.type === "hunter") {
      this.createHunter();
    } else if (this.type === "eagle") {
      this.createEagle();
    } else {
      this.createFurCollector();
    }
  }

  private createHunter() {
    // Red humanoid shape
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.8, 8, 16);
    const hunterMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const body = new THREE.Mesh(bodyGeometry, hunterMaterial);
    body.position.y = 1.2;
    this.group.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const head = new THREE.Mesh(headGeometry, hunterMaterial);
    head.position.y = 1.9;
    this.group.add(head);

    // Hat
    const hatGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
    const hatMaterial = new THREE.MeshStandardMaterial({ color: 0x8b0000 });
    const hat = new THREE.Mesh(hatGeometry, hatMaterial);
    hat.position.y = 2.15;
    this.group.add(hat);

    // Gun (threatening!)
    const gunGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.6);
    const gunMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const gun = new THREE.Mesh(gunGeometry, gunMaterial);
    gun.position.set(0.4, 1.2, 0.3);
    gun.rotation.x = -Math.PI / 4;
    this.group.add(gun);
  }

  private createEagle() {
    // Brown bird shape with wings
    const bodyGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const eagleMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const body = new THREE.Mesh(bodyGeometry, eagleMaterial);
    this.group.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const head = new THREE.Mesh(headGeometry, eagleMaterial);
    head.position.set(0, 0, 0.35);
    this.group.add(head);

    // Beak
    const beakGeometry = new THREE.ConeGeometry(0.08, 0.2, 8);
    const beakMaterial = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
    const beak = new THREE.Mesh(beakGeometry, beakMaterial);
    beak.position.set(0, 0, 0.5);
    beak.rotation.x = Math.PI / 2;
    this.group.add(beak);

    // Wings
    const wingGeometry = new THREE.BoxGeometry(1.2, 0.1, 0.5);
    const wing = new THREE.Mesh(wingGeometry, eagleMaterial);
    this.group.add(wing);

    // Tail
    const tailGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.4);
    const tail = new THREE.Mesh(tailGeometry, eagleMaterial);
    tail.position.set(0, 0, -0.35);
    this.group.add(tail);
  }

  private createFurCollector() {
    // Similar to hunter but different color (dark green)
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.8, 8, 16);
    const collectorMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5a27 });
    const body = new THREE.Mesh(bodyGeometry, collectorMaterial);
    body.position.y = 1.2;
    this.group.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const head = new THREE.Mesh(headGeometry, collectorMaterial);
    head.position.y = 1.9;
    this.group.add(head);

    // Net (for catching)
    const netHandleGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    const handleMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
    const handle = new THREE.Mesh(netHandleGeometry, handleMaterial);
    handle.position.set(0.4, 1.5, 0);
    handle.rotation.z = Math.PI / 4;
    this.group.add(handle);

    const netGeometry = new THREE.SphereGeometry(0.3, 8, 8);
    const netMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xcccccc,
      wireframe: true,
    });
    const net = new THREE.Mesh(netGeometry, netMaterial);
    net.position.set(0.8, 1.8, 0);
    this.group.add(net);
  }

  public spawn(position: THREE.Vector3) {
    this.active = true;
    this.position.copy(position);
    this.group.position.copy(position);
    this.group.visible = true;
  }

  public despawn() {
    this.active = false;
    this.group.visible = false;
  }

  public update(foxPosition: THREE.Vector3, delta: number) {
    if (!this.active) return;

    // Move towards fox
    const direction = new THREE.Vector3()
      .subVectors(foxPosition, this.position)
      .normalize();

    const speed = this.type === "eagle" ? 8 : 5;
    this.position.add(direction.multiplyScalar(speed * delta));
    this.group.position.copy(this.position);

    // Face the fox
    this.group.lookAt(foxPosition);

    // Eagle flies at a higher altitude
    if (this.type === "eagle") {
      this.group.position.y = 4;
      // Swooping motion
      this.group.position.y += Math.sin(Date.now() * 0.005) * 0.5;
    }
  }

  public checkCollision(foxPosition: THREE.Vector3): boolean {
    if (!this.active) return false;
    const distance = this.position.distanceTo(foxPosition);
    return distance < 1.5; // Collision radius
  }
}

export class EnemyManager {
  private enemies: Enemy[] = [];
  private maxEnemies: number = 3;

  constructor(scene: THREE.Scene) {
    // Create pool of enemies
    for (let i = 0; i < this.maxEnemies; i++) {
      const types: Array<"hunter" | "eagle" | "furCollector"> = ["hunter", "eagle", "furCollector"];
      const type = types[i % types.length];
      const enemy = new Enemy(type);
      enemy.group.visible = false;
      scene.add(enemy.group);
      this.enemies.push(enemy);
    }
  }

  public spawnEnemy(foxPosition: THREE.Vector3, step: number) {
    // Find inactive enemy
    const enemy = this.enemies.find(e => !e.active);
    if (!enemy) return;

    // Spawn from random direction
    const angle = Math.random() * Math.PI * 2;
    const distance = 20 + Math.random() * 10;
    const spawnPosition = new THREE.Vector3(
      foxPosition.x + Math.cos(angle) * distance,
      0,
      foxPosition.z + Math.sin(angle) * distance
    );

    enemy.spawn(spawnPosition);
  }

  public update(foxPosition: THREE.Vector3, delta: number): boolean {
    let collision = false;
    
    for (const enemy of this.enemies) {
      if (enemy.active) {
        enemy.update(foxPosition, delta);
        
        if (enemy.checkCollision(foxPosition)) {
          collision = true;
        }
      }
    }
    
    return collision;
  }

  public reset() {
    for (const enemy of this.enemies) {
      enemy.despawn();
    }
  }
}
