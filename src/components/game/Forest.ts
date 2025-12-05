import * as THREE from "three";

export class Forest {
  public group: THREE.Group;
  private ground: THREE.Mesh;
  private trees: THREE.Mesh[] = [];
  private treeCount: number = 50;
  private forestSize: number = 100;

  constructor() {
    this.group = new THREE.Group();

    // Create ground
    this.createGround();

    // Create trees
    this.createTrees();
  }

  private createGround() {
    // Large ground plane with grass texture
    const groundGeometry = new THREE.PlaneGeometry(this.forestSize * 2, this.forestSize * 2, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a5f2f,
      roughness: 0.9,
      metalness: 0.1,
    });

    this.ground = new THREE.Mesh(groundGeometry, groundMaterial);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.group.add(this.ground);

    // Add some grass patches
    for (let i = 0; i < 100; i++) {
      const patchGeometry = new THREE.PlaneGeometry(2, 2);
      const patchMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a7f3f,
        roughness: 1,
      });
      const patch = new THREE.Mesh(patchGeometry, patchMaterial);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(
        (Math.random() - 0.5) * this.forestSize,
        0.01,
        (Math.random() - 0.5) * this.forestSize
      );
      this.group.add(patch);
    }
  }

  private createTrees() {
    for (let i = 0; i < this.treeCount; i++) {
      const tree = this.createTree();
      
      // Random position in forest
      const x = (Math.random() - 0.5) * this.forestSize;
      const z = (Math.random() - 0.5) * this.forestSize;
      
      // Don't place trees too close to center (spawn area)
      if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;
      
      tree.position.set(x, 0, z);
      this.trees.push(tree);
      this.group.add(tree);
    }
  }

  private createTree(): THREE.Mesh {
    const treeGroup = new THREE.Group() as any;

    // Trunk - brown cylinder
    const trunkHeight = 2 + Math.random() * 2;
    const trunkRadius = 0.2 + Math.random() * 0.2;
    const trunkGeometry = new THREE.CylinderGeometry(trunkRadius, trunkRadius * 1.2, trunkHeight, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.9,
    });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Foliage - green cone
    const foliageHeight = 2 + Math.random() * 1.5;
    const foliageRadius = 1 + Math.random() * 0.5;
    const foliageGeometry = new THREE.ConeGeometry(foliageRadius, foliageHeight, 8);
    const foliageMaterial = new THREE.MeshStandardMaterial({
      color: 0x228b22,
      roughness: 0.8,
    });
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.y = trunkHeight + foliageHeight / 2;
    foliage.castShadow = true;
    treeGroup.add(foliage);

    // Add second layer for fuller look
    const foliage2 = new THREE.Mesh(
      new THREE.ConeGeometry(foliageRadius * 0.7, foliageHeight * 0.7, 8),
      foliageMaterial
    );
    foliage2.position.y = trunkHeight + foliageHeight * 0.8;
    foliage2.castShadow = true;
    treeGroup.add(foliage2);

    return treeGroup;
  }

  public updateInfiniteScroll(foxPosition: THREE.Vector3) {
    // Update tree positions to create infinite scrolling effect
    for (const tree of this.trees) {
      const distance = tree.position.distanceTo(foxPosition);
      
      // If tree is too far behind, move it forward
      if (tree.position.z > foxPosition.z + this.forestSize / 2) {
        tree.position.z -= this.forestSize;
      }
      
      // If tree is too far ahead, move it back
      if (tree.position.z < foxPosition.z - this.forestSize / 2) {
        tree.position.z += this.forestSize;
      }
      
      // Same for x-axis
      if (tree.position.x > foxPosition.x + this.forestSize / 2) {
        tree.position.x -= this.forestSize;
      }
      
      if (tree.position.x < foxPosition.x - this.forestSize / 2) {
        tree.position.x += this.forestSize;
      }
    }

    // Update ground position to follow fox
    this.ground.position.x = foxPosition.x;
    this.ground.position.z = foxPosition.z;
  }
}
