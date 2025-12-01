import { Scene, MeshBuilder, Vector3, StandardMaterial, Color3, Mesh, PhysicsImpostor } from '@babylonjs/core';

/**
 * TrackLoader - Creates and loads race track
 */

export class TrackLoader {
    private scene: Scene;

    constructor(scene: Scene) {
        this.scene = scene;
    }

    public async loadTrack(): Promise<void> {
        // For now, create a simple procedural track
        // In production, this would load a GLTF/GLB model
        this.createProceduralTrack();
    }

    private createProceduralTrack(): void {
        // Ground
        const ground = MeshBuilder.CreateGround('ground', {
            width: 200,
            height: 200,
        }, this.scene);

        const groundMaterial = new StandardMaterial('groundMaterial', this.scene);
        groundMaterial.diffuseColor = new Color3(0.2, 0.6, 0.3); // Green grass
        ground.material = groundMaterial;
        ground.physicsImpostor = new PhysicsImpostor(
            ground,
            PhysicsImpostor.BoxImpostor,
            { mass: 0, friction: 0.8, restitution: 0.2 },
            this.scene
        );

        // Racing track (oval shape)
        this.createOvalTrack();

        // Add some environment decorations
        this.createEnvironment();
    }

    private createOvalTrack(): void {
        const trackMaterial = new StandardMaterial('trackMaterial', this.scene);
        trackMaterial.diffuseColor = new Color3(0.3, 0.3, 0.3); // Dark gray asphalt
        trackMaterial.specularColor = new Color3(0.1, 0.1, 0.1);

        // Oval track parameters
        const radiusX = 40;
        const radiusZ = 60;
        const trackWidth = 8;
        const segments = 64;

        // Create track surface
        const trackPoints: Vector3[] = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = Math.sin(angle) * radiusX;
            const z = Math.cos(angle) * radiusZ;
            trackPoints.push(new Vector3(x, 0.1, z));
        }

        // Create track mesh using ribbon
        const trackInner: Vector3[] = [];
        const trackOuter: Vector3[] = [];

        trackPoints.forEach(point => {
            const angle = Math.atan2(point.x, point.z);
            const perpX = Math.cos(angle) * trackWidth / 2;
            const perpZ = -Math.sin(angle) * trackWidth / 2;

            trackInner.push(new Vector3(point.x - perpX, point.y, point.z - perpZ));
            trackOuter.push(new Vector3(point.x + perpX, point.y, point.z + perpZ));
        });

        const track = MeshBuilder.CreateRibbon('track', {
            pathArray: [trackInner, trackOuter],
            closeArray: true,
            closePath: true,
        }, this.scene);

        track.material = trackMaterial;

        // Track borders (visual)
        this.createTrackBorders(trackInner, trackOuter);

        // Checkpoints (invisible)
        this.createCheckpoints(trackPoints);
    }

    private createTrackBorders(inner: Vector3[], outer: Vector3[]): void {
        const borderMaterial = new StandardMaterial('borderMaterial', this.scene);
        borderMaterial.diffuseColor = new Color3(1, 0, 0); // Red borders
        borderMaterial.emissiveColor = new Color3(0.3, 0, 0);

        [inner, outer].forEach((points, index) => {
            for (let i = 0; i < points.length - 1; i += 4) {
                const border = MeshBuilder.CreateCylinder(`border${index}_${i}`, {
                    height: 1,
                    diameter: 0.5,
                }, this.scene);
                border.position = points[i].clone();
                border.position.y = 0.5;
                border.material = borderMaterial;
            }
        });
    }

    private createCheckpoints(trackPoints: Vector3[]): void {
        // Create invisible checkpoints for lap counting
        const checkpointCount = 8;
        const checkpointInterval = Math.floor(trackPoints.length / checkpointCount);

        for (let i = 0; i < checkpointCount; i++) {
            const point = trackPoints[i * checkpointInterval];
            const checkpoint = MeshBuilder.CreateBox(`checkpoint${i}`, {
                width: 15,
                height: 5,
                depth: 1,
            }, this.scene);
            checkpoint.position = point.clone();
            checkpoint.position.y = 2.5;
            checkpoint.isVisible = false; // Make invisible
            checkpoint.metadata = { isCheckpoint: true, id: i };

            // In production, add trigger collision for lap counting
        }
    }

    private createEnvironment(): void {
        // Add some trees around the track
        const treeMaterial = new StandardMaterial('treeMaterial', this.scene);
        treeMaterial.diffuseColor = new Color3(0.1, 0.5, 0.1); // Dark green

        const positions = [
            new Vector3(-60, 0, -80),
            new Vector3(60, 0, -80),
            new Vector3(-60, 0, 80),
            new Vector3(60, 0, 80),
            new Vector3(-70, 0, 0),
            new Vector3(70, 0, 0),
            new Vector3(0, 0, -90),
            new Vector3(0, 0, 90),
        ];

        positions.forEach((pos, i) => {
            // Tree trunk
            const trunk = MeshBuilder.CreateCylinder(`trunk${i}`, {
                height: 5,
                diameter: 1,
            }, this.scene);
            trunk.position = pos.clone();
            trunk.position.y = 2.5;

            const trunkMat = new StandardMaterial(`trunkMat${i}`, this.scene);
            trunkMat.diffuseColor = new Color3(0.4, 0.2, 0);
            trunk.material = trunkMat;

            // Tree foliage
            const foliage = MeshBuilder.CreateSphere(`foliage${i}`, {
                diameter: 6,
            }, this.scene);
            foliage.position = pos.clone();
            foliage.position.y = 6;
            foliage.material = treeMaterial;
        });

        // Start/Finish line
        this.createStartLine();
    }

    private createStartLine(): void {
        const lineMaterial = new StandardMaterial('lineMaterial', this.scene);
        lineMaterial.diffuseColor = new Color3(1, 1, 1); // White
        lineMaterial.emissiveColor = new Color3(0.5, 0.5, 0.5);

        // Checkered pattern
        for (let i = 0; i < 8; i++) {
            const tile = MeshBuilder.CreateBox(`startTile${i}`, {
                width: 2,
                height: 0.05,
                depth: 1,
            }, this.scene);
            tile.position = new Vector3(-7 + i * 2, 0.15, 60);
            tile.material = lineMaterial;

            if (i % 2 === 0) {
                const blackMat = new StandardMaterial(`blackTile${i}`, this.scene);
                blackMat.diffuseColor = new Color3(0, 0, 0);
                tile.material = blackMat;
            }
        }
    }
}
